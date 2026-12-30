alter table mine.players add column gear integer[] not null default array[0,0,0,0,0,0,0], add column gear_spent bigint not null default 0, add column roll bigint not null default (1+floor(random()*2147483645)::bigint);
CREATE OR REPLACE FUNCTION mine.season_earned(p mine.players)
 RETURNS bigint
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select (p.gear_spent+p.coins + 10*(p.hit::numeric-1)*p.hit*(2*p.hit::numeric-1)/6
   + ((p.cap-500-p.bonus)/50::numeric)*(40+50*((p.cap-500-p.bonus)/50::numeric-1))
   + case when p.season>=2974 then 10*m*(m-1)*(2*m-1) else 0 end
   + 35*p.auto)::bigint
 from (select (p.cap-500-p.bonus)/50::numeric as m) upgrades
 $function$
;
CREATE OR REPLACE FUNCTION mine.advance(w integer, sl integer)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if not exists(select from mine.players where season<w) then return; end if;
 perform pg_advisory_xact_lock(60406);
 if not exists(select from mine.players where season<w) then return; end if;
 -- Freeze the final standings before calculating and recording movements.
 perform id from mine.players where season<w order by id for update;
 with ranked as (
   select p.*,row_number() over(partition by season,league,group_id order by d desc,stamp,alias_no)::int as pos,
     count(*) over(partition by season,league,group_id)::int as num
   from mine.players p where season<w
 ), movements as (
   select r.*,r.league+case when r.pos<=up and r.d>0 then 1 when r.pos>r.num-down then -1 else 0 end as next_league,
     mine.season_earned(p) as earned
   from ranked r join mine.players p on p.id=r.id cross join lateral mine.zones(r.num,r.league)
 ), archived as (
   insert into mine.results(player,season,depth,league,group_id,earned,place,group_size,next_league)
   select id,season,d,league,group_id,earned,pos,num,next_league from movements where season>=0
   on conflict(player,season) do nothing returning player
 )
 update mine.players p set
 summary=case when m.season>=0 then jsonb_build_object('number',m.season-2973,'depth',m.d,'coins',m.coins,
     'earned',m.earned,'hit',m.hit,'max',m.cap,'place',m.pos,'groupSize',m.num,'league',m.league,
     'nextLeague',m.next_league,'seen',false) else p.summary end,
 league=m.next_league,season=w,slot=sl,d=0,h=0,cap=500+p.bonus,e=500+p.bonus,
 gear=array[0,0,0,0,0,0,0],gear_spent=0,hit=1,auto=0,coins=0,rev=p.rev+1
 from movements m where m.id=p.id;
 perform mine.regroup();
end $function$
;
CREATE OR REPLACE FUNCTION public.mine_turn(uid bigint, expected bigint, cmd text, n integer, idx integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 p mine.players%rowtype;
 ms bigint; sl int; wk int; cost bigint; hp int; gain int; cnt int:=0;
 status text:='ok'; dirty boolean:=false;
begin
 ms:=floor(extract(epoch from clock_timestamp())*1000);
 sl:=floor((extract(epoch from transaction_timestamp())+10800)/21600);
 wk:=(sl+12)/28;
 perform mine.advance(wk,sl);
 insert into mine.players(id) values(uid) on conflict do nothing;
 select * into p from mine.players where id=uid for update;
 if p.season>wk or p.slot>sl then status:='stale';
 else
 if p.season<>wk then
   if p.season>=0 then
    -- Existing players must be advanced as a group, never independently.
    raise exception 'season not advanced';
   end if;
   p.season:=wk;p.d:=0;p.h:=0;p.cap:=500+p.bonus;p.hit:=1;p.auto:=0;p.coins:=0;
   dirty:=true;
 end if;
 if p.slot<>sl then p.slot:=sl;p.e:=p.cap;dirty:=true;end if;
 if cmd='read' then null;
 elsif expected is distinct from p.rev or dirty then status:='stale';
 elsif cmd='dig' and n between 1 and 24 then
   p.credit:=least(24,p.credit+greatest(0,ms-p.stamp)*0.012);
   p.stamp:=ms;
   if p.credit<n then status:='slow';
   else
    p.credit:=p.credit-n;
    for i in 1..n loop
     exit when p.e<=0;
     p.roll:=p.roll*48271%2147483647;
     if p.roll%100>=2*p.gear[6] then p.e:=p.e-1;end if;
     p.roll:=p.roll*48271%2147483647;
     p.h:=p.h+p.hit+case when p.roll%100<3+2*p.gear[4] then p.hit+(p.hit*p.gear[5])/5 else 0 end;
     loop
      hp:=3+3*(p.d/20);
      exit when p.h<hp;
      gain:=2+case when wk<2974 then p.d/20
        else least(5,p.d/20)+greatest(0,p.d/20-5)/6 end;p.h:=p.h-hp;p.d:=p.d+1;
      p.roll:=p.roll*48271%2147483647;
      gain:=(gain+p.gear[2])*case when p.roll%100<2+p.gear[3] then 3 else 1 end;
      if p.d=any(array[5,12,25,50,100,200,500,1000]) and not(p.d=any(p.found)) then
        p.found:=array_append(p.found,p.d);gain:=gain+10+5*p.gear[7];
      end if;
      p.coins:=p.coins+gain;p.total:=p.total+gain;
     end loop;
    end loop;
    p.best:=greatest(p.d,p.best);dirty:=true;
   end if;
 elsif cmd='buy' and idx between 0 and 9 and n between 1 and 100000 then
   while cnt<n loop
    exit when idx>=3 and p.gear[idx-2]>=10;
    cost:=case idx when 0 then 10::bigint*p.hit*p.hit when 1 then 40+2::bigint*(p.cap-500-p.bonus)
      +case when wk>=2974 then 60::bigint*((p.cap-500-p.bonus)/50)*((p.cap-500-p.bonus)/50) else 0 end when 2 then 35 else (array[25,60,35,30,25,55,15])[idx-2]*(1+p.gear[idx-2])*(1+p.gear[idx-2]) end;
    exit when p.coins<cost or (idx=2 and p.auto=1);
    p.coins:=p.coins-cost;cnt:=cnt+1;
    if idx=0 then p.hit:=p.hit+1;
    elsif idx=1 then p.cap:=p.cap+50;p.e:=p.e+50;
    elsif idx=2 then p.auto:=1;else p.gear[idx-2]:=p.gear[idx-2]+1;p.gear_spent:=p.gear_spent+cost;end if;
   end loop;
   if cnt<>n then
     select * into p from mine.players where id=uid;
     status:='rejected';
   else dirty:=true;end if;
 end if;
 end if;
 if dirty then
  p.rev:=p.rev+1;
  update mine.players set rev=p.rev,season=p.season,slot=p.slot,d=p.d,h=p.h,e=p.e,cap=p.cap,
  hit=p.hit,auto=p.auto,coins=p.coins,total=p.total,best=p.best,found=p.found,summary=p.summary,
  gear=p.gear,gear_spent=p.gear_spent,roll=p.roll,credit=p.credit,stamp=p.stamp where id=uid;
 end if;
 return jsonb_build_object('time',ms,'rev',p.rev,'status',status,'state',jsonb_build_object(
 'gear',p.gear,'roll',p.roll,'week',p.season,'slot',p.slot,'d',p.d,'h',p.h,'e',p.e,'max',p.cap,'hit',p.hit,'auto',p.auto,
 'c',p.coins,'all',p.total,'best',p.best,'found',p.found,'summary',p.summary));
end $function$
;