create schema if not exists mine;
revoke all on schema mine from public,anon,authenticated;
create table mine.players(
 id bigint primary key, rev bigint default 0, season int default -1, slot int default -1,
 d int default 0,h int default 0,e int default 500,cap int default 500,
 hit int default 1, auto int default 0,coins bigint default 0,total bigint default 0,
 best int default 0, found int[] default '{}', summary jsonb,
 league int default 1, group_id bigint, credit numeric default 24,stamp bigint default 0
);
create table mine.results(player bigint,season int,depth int,league int,group_id bigint,primary key(player,season));
alter table mine.players enable row level security;
alter table mine.results enable row level security;
create function public.mine_turn(uid bigint,expected bigint,cmd text,n int,idx int)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 p mine.players%rowtype;
 ms bigint; sl int; wk int; cost bigint; hp int; gain int; cnt int:=0;
 status text:='ok'; dirty boolean:=false;
begin
 insert into mine.players(id) values(uid) on conflict do nothing;
 select * into p from mine.players where id=uid for update;
 ms:=floor(extract(epoch from clock_timestamp())*1000);
 sl:=(ms+10800000)/21600000;
 wk:=(sl+12)/28;
 if p.season<>wk then
   if p.season>=0 then
    insert into mine.results values(uid,p.season,p.d,p.league,p.group_id);
    p.summary:=jsonb_build_object('number',p.season-2974+1,'depth',p.d,'coins',p.coins,'hit',p.hit,'max',p.cap);
   end if;
   p.season:=wk;p.d:=0;p.h:=0;p.cap:=500;p.hit:=1;p.auto:=0;p.coins:=0;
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
      gain:=2+p.d/20;p.h:=p.h-hp;p.d:=p.d+1;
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
    cost:=case idx when 0 then 10::bigint*p.hit*p.hit when 1 then 40+2*(p.cap-500) else 35 end;
    exit when p.coins<cost or (idx=2 and p.auto=1);
    p.coins:=p.coins-cost;cnt:=cnt+1;
    if idx=0 then p.hit:=p.hit+1;
    elsif idx=1 then p.cap:=p.cap+50;p.e:=p.e+50;
    else p.auto:=1;end if;
   end loop;
   if cnt<>n then raise exception 'invalid purchase';end if;
   dirty:=true;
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
end $$;
revoke all on function public.mine_turn(bigint,bigint,text,int,int) from public,anon,authenticated;
grant execute on function public.mine_turn(bigint,bigint,text,int,int) to service_role;