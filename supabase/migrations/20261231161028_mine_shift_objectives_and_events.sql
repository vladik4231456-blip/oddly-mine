alter table mine.players add column shift_stats integer[] not null default array[-1,0,0,0,0,0,0,0,0,0],add column trophies integer not null default 0;
-- day, strikes, depth, mined coins, countdown, power, pay, free, sets, lifetime strikes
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
 shift_stats=array[-1,0,0,0,0,0,0,0,p.shift_stats[9],p.shift_stats[10]],trophies=p.trophies+case when m.pos<=10 and m.d>0 then 1 else 0 end,summary=case when m.season>=0 then jsonb_build_object('number',m.season-2973,'depth',m.d,'coins',m.coins,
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
 prize int; bd int; bc bigint; sets int; ms bigint; sl int; wk int; cost bigint; hp int; gain int; cnt int:=0;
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
 if p.shift_stats[1]<>sl/4 then
 p.shift_stats[1]:=sl/4;p.shift_stats[2]:=0;p.shift_stats[3]:=0;p.shift_stats[4]:=0;
 p.coins:=p.coins+10;p.total:=p.total+10;dirty:=true;end if;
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
 prize:=0;bd:=p.d;bc:=p.coins;p.shift_stats[10]:=p.shift_stats[10]+1;
 if p.shift_stats[5]=0 then p.shift_stats[5]:=36+p.roll%25;end if;
     p.roll:=p.roll*48271%2147483647;
     if p.shift_stats[8]=0 and p.roll%100>=2*p.gear[6] then p.e:=p.e-1;end if;
     p.roll:=p.roll*48271%2147483647;
     p.h:=p.h+p.hit+case when p.roll%100<3+2*p.gear[4] then p.hit+(p.hit*p.gear[5])/5 else 0 end;
     if p.shift_stats[6]>0 then p.h:=p.h+p.hit;end if;
     loop
      hp:=3+3*(p.d/20);
      exit when p.h<hp;
      gain:=2+case when wk<2974 then p.d/20
        else least(5,p.d/20)+greatest(0,p.d/20-5)/6 end;p.h:=p.h-hp;p.d:=p.d+1;
      p.roll:=p.roll*48271%2147483647;
      gain:=(gain+p.gear[2])*case when p.shift_stats[7]>0 then 2 else 1 end*case when p.roll%100<2+2*p.gear[3] then 3 else 1 end;
      if p.d=any(array[5,12,25,50,100,200,500,1000]) and not(p.d=any(p.found)) then
        p.found:=array_append(p.found,p.d);gain:=gain+10+5*p.gear[7];
      end if;
      p.coins:=p.coins+gain;p.total:=p.total+gain;
     end loop;
     p.best:=greatest(p.d,p.best);
     for k in 5..8 loop p.shift_stats[k]:=greatest(0,p.shift_stats[k]-1);end loop;
     if p.shift_stats[5]=0 then
       p.shift_stats[5]:=105+(p.roll/5)%51;
       case p.roll%5
         when 0 then p.e:=least(p.cap,p.e+15);
         when 1 then prize:=20;
         when 2 then p.shift_stats[7]:=20;
         when 3 then p.shift_stats[6]:=15;
         else p.shift_stats[8]:=10;
       end case;
     end if;
     select count(*) into sets from unnest(array[25,65,125,240,450,700,1100,1500]) x where x<=p.best;
     prize:=prize+30*greatest(0,sets-p.shift_stats[9]);p.shift_stats[9]:=sets;
     if p.shift_stats[2]=99 then prize:=prize+10;end if;
     if p.shift_stats[3]<10 and p.shift_stats[3]+p.d-bd>=10 then prize:=prize+15;end if;
     if p.shift_stats[4]<60 and p.shift_stats[4]+p.coins-bc>=60 then prize:=prize+20;end if;
     p.shift_stats[2]:=p.shift_stats[2]+1;p.shift_stats[3]:=p.shift_stats[3]+p.d-bd;p.shift_stats[4]:=p.shift_stats[4]+(p.coins-bc);
     p.coins:=p.coins+prize;p.total:=p.total+prize;dirty:=true;
    end loop;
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
  shift_stats=p.shift_stats,gear=p.gear,gear_spent=p.gear_spent,roll=p.roll,credit=p.credit,stamp=p.stamp where id=uid;
 end if;
 return jsonb_build_object('time',ms,'rev',p.rev,'status',status,'state',jsonb_build_object(
 'stats',p.shift_stats,'cups',p.trophies,'gear',p.gear,'roll',p.roll,'week',p.season,'slot',p.slot,'d',p.d,'h',p.h,'e',p.e,'max',p.cap,'hit',p.hit,'auto',p.auto,
 'c',p.coins,'all',p.total,'best',p.best,'found',p.found,'summary',p.summary));
end $function$
;
CREATE OR REPLACE FUNCTION public.mine_game(uid bigint, expected bigint, cmd text, n integer, idx integer, nick text, pic text, invite text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 sl int:=floor((extract(epoch from transaction_timestamp())+10800)/21600);
 wk int:=(sl+12)/28;
 result jsonb; me mine.players%rowtype; grp bigint;
begin
 perform mine.advance(wk,sl);
 if not exists(select from mine.players where id=uid) then
   perform pg_advisory_xact_lock(60406);
   select group_id into grp from mine.players where league=1 group by group_id having count(*)<30 order by count(*),random() limit 1;
   if grp is null then select coalesce(max(group_id),0)+1 into grp from mine.players where league=1;end if;
   insert into mine.players(id,season,slot,group_id,rev) values(uid,wk,sl,grp,1) on conflict do nothing;
   if found and invite ~ '^r_[a-f0-9]{32}$' then
     update mine.players set bonus=bonus+20,cap=cap+20,e=e+20
       where invite_code=substr(invite,3)::uuid and id<>uid;
     if found then
       update mine.players set invited_by=(select id from mine.players where invite_code=substr(invite,3)::uuid) where id=uid;
     end if;
   end if;
 end if;
 if cmd in ('read','share') then
   update mine.players set nickname=left(nick,32),photo=left(pic,1024)
    where id=uid and (nickname,photo) is distinct from (left(nick,32),left(pic,1024));
 end if;
 -- Reserved read arguments acknowledge the displayed summary, scoped to this verified Telegram account.
 if cmd='read' and idx=91 and n>=0 then
   update mine.players set summary=jsonb_set(summary,'{seen}','true'::jsonb)
   where id=uid and summary->>'number'=n::text and coalesce(summary->>'seen','false')<>'true';
 end if;
 result:=public.mine_turn(uid,expected,case when cmd in ('dig','buy') then cmd else 'read' end,n,idx);
 select * into me from mine.players where id=uid;
 if cmd='friends' then
   return jsonb_build_object('bonus',me.bonus,'names',array(
     select coalesce(nickname,'Шахтёр №'||alias_no) from mine.players
     where invited_by=uid order by alias_no desc limit 30 offset greatest(n,0)));
 end if;
 if cmd not in ('board','share') then
   return result || jsonb_build_object('state',(result->'state')||jsonb_build_object('place',(select 1+count(*) from mine.players p
      where p.league=me.league and p.group_id=me.group_id and
      (p.d>me.d or (p.d=me.d and (p.stamp,p.alias_no)<(me.stamp,me.alias_no)))),
      'rival',(select jsonb_build_array(coalesce(p.nickname,'Шахтёр №'||p.alias_no),p.d) from mine.players p where p.league=me.league and p.group_id=me.group_id and p.d>me.d order by p.d,p.alias_no limit 1),
      'history',(select coalesce(jsonb_agg(x),'[]'::jsonb) from (select season-2973 as season,depth,place,league,next_league from mine.results where player=uid order by season desc limit 12)x),
      'earned',mine.season_earned(me),
      'seasons',(select count(*) from mine.results where player=uid),
      'bestLeague',greatest(me.league,(select max(league) from mine.results where player=uid)),
      'bestPlace',(select min(place) from mine.results where player=uid),
      'bonus',me.bonus,'code','r_'||replace(me.invite_code::text,'-',''),'league',me.league,'group',me.group_id,'shared',me.nickname is not null));
 end if;
 if idx not between 0 and 3 then raise exception 'invalid tab';end if;
 with ranked as materialized (
 select p.id,p.nickname,p.alias_no,p.photo,p.league,p.d,p.best,p.total,p.found,row_number() over(order by case idx when 2 then best when 3 then total else d end desc,stamp,alias_no) as pos
 from mine.players p where idx<>0 or (league=me.league and group_id=me.group_id)
 ), entries as not materialized (
 select pos,id=uid as own,jsonb_build_object('rank',pos,'self',id=uid,'name',coalesce(nickname,'Шахтёр №'||alias_no),
 'avatar',photo,'league',league,'depth',d,'best',best,'coins',total,'found',cardinality(ranked.found)) as item from ranked
 ), stats as (select count(*)::int as num from entries)
 select jsonb_build_object('count',num,'up',up,'down',down,'league',me.league,'group',me.group_id,'shared',me.nickname is not null,
 'self',(select item from entries where own),
 'rows',coalesce((select jsonb_agg(item order by pos) from entries where pos between 1+case when cmd='share' then 0 else greatest(0,n)::bigint end and 30+case when cmd='share' then 0 else greatest(0,n)::bigint end),'[]'::jsonb))
 into result from stats cross join lateral mine.zones(num,me.league);
 return result;
end $function$
;