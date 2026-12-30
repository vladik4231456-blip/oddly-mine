CREATE OR REPLACE FUNCTION mine.season_earned(p mine.players)
 RETURNS bigint
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select (p.coins + 10*(p.hit::numeric-1)*p.hit*(2*p.hit::numeric-1)/6
   + ((p.cap-500-p.bonus)/50::numeric)*(40+50*((p.cap-500-p.bonus)/50::numeric-1))
   + case when p.season>=2974 then 10*m*(m-1)*(2*m-1) else 0 end
   + 35*p.auto)::bigint
 from (select (p.cap-500-p.bonus)/50::numeric as m) upgrades
 $function$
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
    for i in 1..least(p.e,n) loop
     p.e:=p.e-1;p.h:=p.h+p.hit;
     loop
      hp:=3+3*(p.d/20);
      exit when p.h<hp;
      gain:=2+case when wk<2974 then p.d/20
        else least(5,p.d/20)+greatest(0,p.d/20-5)/6 end;p.h:=p.h-hp;p.d:=p.d+1;
      if p.d=any(array[5,12,25,50,100,200,500,1000]) and not(p.d=any(p.found)) then
        p.found:=array_append(p.found,p.d);gain:=gain+10;
      end if;
      p.coins:=p.coins+gain;p.total:=p.total+gain;
     end loop;
    end loop;
    p.best:=greatest(p.d,p.best);dirty:=true;
   end if;
 elsif cmd='buy' and idx between 0 and 2 and n between 1 and 100000 then
   while cnt<n loop
    cost:=case idx when 0 then 10::bigint*p.hit*p.hit when 1 then 40+2::bigint*(p.cap-500-p.bonus)
      +case when wk>=2974 then 60::bigint*((p.cap-500-p.bonus)/50)*((p.cap-500-p.bonus)/50) else 0 end else 35 end;
    exit when p.coins<cost or (idx=2 and p.auto=1);
    p.coins:=p.coins-cost;cnt:=cnt+1;
    if idx=0 then p.hit:=p.hit+1;
    elsif idx=1 then p.cap:=p.cap+50;p.e:=p.e+50;
    else p.auto:=1;end if;
   end loop;
   if cnt<>n then raise exception 'invalid purchase';end if;
   dirty:=true;
 end if;
 end if;
 if dirty then
  p.rev:=p.rev+1;
  update mine.players set rev=p.rev,season=p.season,slot=p.slot,d=p.d,h=p.h,e=p.e,cap=p.cap,
  hit=p.hit,auto=p.auto,coins=p.coins,total=p.total,best=p.best,found=p.found,summary=p.summary,
  credit=p.credit,stamp=p.stamp where id=uid;
 end if;
 return jsonb_build_object('time',ms,'rev',p.rev,'status',status,'state',jsonb_build_object(
 'week',p.season,'slot',p.slot,'d',p.d,'h',p.h,'e',p.e,'max',p.cap,'hit',p.hit,'auto',p.auto,
 'c',p.coins,'all',p.total,'best',p.best,'found',p.found,'summary',p.summary));
end $function$
;