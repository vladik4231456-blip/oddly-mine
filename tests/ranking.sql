begin;
create temp table players(like mine.players including defaults including identity including indexes);
create temp table results(like mine.results including defaults including indexes);
CREATE OR REPLACE FUNCTION pg_temp.season_earned(p pg_temp.players)
 RETURNS bigint
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select (p.coins + 10*(p.hit::numeric-1)*p.hit*(2*p.hit::numeric-1)/6
   + ((p.cap-500-p.bonus)/50::numeric)*(40+50*((p.cap-500-p.bonus)/50::numeric-1))
   + case when p.season>=2975 then 10*m*(m-1)*(2*m-1) else 0 end
   + 35*p.auto)::bigint
 from (select (p.cap-500-p.bonus)/50::numeric as m) upgrades
 $function$
;
CREATE OR REPLACE FUNCTION pg_temp.regroup()
 RETURNS void
 LANGUAGE sql
 SET search_path TO ''
AS $function$
with numbered as (
 select id,row_number() over(partition by league order by random()) as pos,
 (count(*) over(partition by league)+29)/30 as groups_n from pg_temp.players
)
update pg_temp.players p set group_id=1+(pos-1)%groups_n from numbered where numbered.id=p.id
$function$
;
CREATE OR REPLACE FUNCTION pg_temp.advance(w integer, sl integer)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if not exists(select from pg_temp.players where season<w) then return; end if;
 perform pg_advisory_xact_lock(60406);
 if not exists(select from pg_temp.players where season<w) then return; end if;
 -- Freeze the final standings before calculating and recording movements.
 perform id from pg_temp.players where season<w order by id for update;
 with ranked as (
   select p.*,row_number() over(partition by season,league,group_id order by d desc,stamp,alias_no)::int as pos,
     count(*) over(partition by season,league,group_id)::int as num
   from pg_temp.players p where season<w
 ), movements as (
   select r.*,r.league+case when r.pos<=up and r.d>0 then 1 when r.pos>r.num-down then -1 else 0 end as next_league,
     pg_temp.season_earned(p) as earned
   from ranked r join pg_temp.players p on p.id=r.id cross join lateral mine.zones(r.num,r.league)
 ), archived as (
   insert into pg_temp.results(player,season,depth,league,group_id,earned,place,group_size,next_league)
   select id,season,d,league,group_id,earned,pos,num,next_league from movements where season>=0
   on conflict(player,season) do nothing returning player
 )
 update pg_temp.players p set
 summary=case when m.season>=0 then jsonb_build_object('number',m.season-2973,'depth',m.d,'coins',m.coins,
     'earned',m.earned,'hit',m.hit,'max',m.cap,'place',m.pos,'groupSize',m.num,'league',m.league,
     'nextLeague',m.next_league,'seen',false) else p.summary end,
 league=m.next_league,season=w,slot=sl,d=0,h=0,cap=500+p.bonus,e=500+p.bonus,
 hit=1,auto=0,coins=0,rev=p.rev+1
 from movements m where m.id=p.id;
 perform pg_temp.regroup();
end $function$
;
CREATE OR REPLACE FUNCTION pg_temp.mine_turn(uid bigint, expected bigint, cmd text, n integer, idx integer)
 RETURNS jsonb
 LANGUAGE plpgsql

 SET search_path TO ''
AS $function$
declare
 p pg_temp.players%rowtype;
 ms bigint; sl int; wk int; cost bigint; hp int; gain int; cnt int:=0;
 status text:='ok'; dirty boolean:=false;
begin
 ms:=floor(extract(epoch from clock_timestamp())*1000);
 sl:=floor((extract(epoch from current_setting('test.mine_clock')::timestamptz)+10800)/21600);
 wk:=(sl+12)/28;
 perform pg_temp.advance(wk,sl);
 insert into pg_temp.players(id) values(uid) on conflict do nothing;
 select * into p from pg_temp.players where id=uid for update;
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
      gain:=2+case when wk<2975 then p.d/20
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
      +case when wk>=2975 then 60::bigint*((p.cap-500-p.bonus)/50)*((p.cap-500-p.bonus)/50) else 0 end else 35 end;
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
  update pg_temp.players set rev=p.rev,season=p.season,slot=p.slot,d=p.d,h=p.h,e=p.e,cap=p.cap,
  hit=p.hit,auto=p.auto,coins=p.coins,total=p.total,best=p.best,found=p.found,summary=p.summary,
  credit=p.credit,stamp=p.stamp where id=uid;
 end if;
 return jsonb_build_object('time',ms,'rev',p.rev,'status',status,'state',jsonb_build_object(
 'week',p.season,'slot',p.slot,'d',p.d,'h',p.h,'e',p.e,'max',p.cap,'hit',p.hit,'auto',p.auto,
 'c',p.coins,'all',p.total,'best',p.best,'found',p.found,'summary',p.summary));
end $function$
;
CREATE OR REPLACE FUNCTION pg_temp.mine_game(uid bigint, expected bigint, cmd text, n integer, idx integer, nick text, pic text, invite text)
 RETURNS jsonb
 LANGUAGE plpgsql

 SET search_path TO ''
AS $function$
declare
 sl int:=floor((extract(epoch from current_setting('test.mine_clock')::timestamptz)+10800)/21600);
 wk int:=(sl+12)/28;
 result jsonb; me pg_temp.players%rowtype; grp bigint;
begin
 perform pg_temp.advance(wk,sl);
 if not exists(select from pg_temp.players where id=uid) then
   perform pg_advisory_xact_lock(60406);
   select group_id into grp from pg_temp.players where league=1 group by group_id having count(*)<30 order by count(*),random() limit 1;
   if grp is null then select coalesce(max(group_id),0)+1 into grp from pg_temp.players where league=1;end if;
   insert into pg_temp.players(id,season,slot,group_id,rev) values(uid,wk,sl,grp,1) on conflict do nothing;
   if found and invite ~ '^r_[a-f0-9]{32}$' then
     update pg_temp.players set bonus=bonus+20,cap=cap+20,e=e+20
       where invite_code=substr(invite,3)::uuid and id<>uid;
     if found then
       update pg_temp.players set invited_by=(select id from pg_temp.players where invite_code=substr(invite,3)::uuid) where id=uid;
     end if;
   end if;
 end if;
 if cmd in ('read','share') then
   update pg_temp.players set nickname=left(nick,32),photo=left(pic,1024)
    where id=uid and (nickname,photo) is distinct from (left(nick,32),left(pic,1024));
 end if;
 -- Reserved read arguments acknowledge the displayed summary, scoped to this verified Telegram account.
 if cmd='read' and idx=91 and n>=0 then
   update pg_temp.players set summary=jsonb_set(summary,'{seen}','true'::jsonb)
   where id=uid and summary->>'number'=n::text and coalesce(summary->>'seen','false')<>'true';
 end if;
 result:=pg_temp.mine_turn(uid,expected,case when cmd in ('dig','buy') then cmd else 'read' end,n,idx);
 select * into me from pg_temp.players where id=uid;
 if cmd='friends' then
   return jsonb_build_object('bonus',me.bonus,'names',array(
     select coalesce(nickname,'Шахтёр №'||alias_no) from pg_temp.players
     where invited_by=uid order by alias_no desc limit 30 offset greatest(n,0)));
 end if;
 if cmd not in ('board','share') then
   return result || jsonb_build_object('state',(result->'state')||jsonb_build_object('place',(select 1+count(*) from pg_temp.players p
      where p.league=me.league and p.group_id=me.group_id and
      (p.d>me.d or (p.d=me.d and (p.stamp,p.alias_no)<(me.stamp,me.alias_no)))),
      'earned',pg_temp.season_earned(me),
      'seasons',(select count(*) from pg_temp.results where player=uid),
      'bestLeague',greatest(me.league,(select max(league) from pg_temp.results where player=uid)),
      'bestPlace',(select min(place) from pg_temp.results where player=uid),
      'bonus',me.bonus,'code','r_'||replace(me.invite_code::text,'-',''),'league',me.league,'group',me.group_id,'shared',me.nickname is not null));
 end if;
 if idx not between 0 and 3 then raise exception 'invalid tab';end if;
 with ranked as materialized (
 select p.id,p.nickname,p.alias_no,p.photo,p.league,p.d,p.best,p.total,p.found,row_number() over(order by case idx when 2 then best when 3 then total else d end desc,stamp,alias_no) as pos
 from pg_temp.players p where idx<>0 or (league=me.league and group_id=me.group_id)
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
set local test.mine_clock='2027-01-03 23:59:59+03';
do $$
declare a jsonb;b jsonb;c text;i int;
begin
a:=pg_temp.mine_game(1,0,'read',0,0,'test',null,null);
c:=a#>>'{state,code}';
for i in 1..2 loop perform pg_temp.mine_game(2,0,'read',0,0,'test',null,c);end loop;
if (select bonus from pg_temp.players where id=1)<>20 then raise exception 'bonus';end if;
a:=pg_temp.mine_game(1,1,'dig',3,0,null,null,null);
b:=pg_temp.mine_game(1,1,'dig',3,0,null,null,null);
if b->>'status'<>'stale' or a#>>'{state,e}'<>'517' or b#>>'{state,c}'<>'2' then raise exception 'dig %',a;end if;
b:=pg_temp.mine_game(1,2,'dig',25,0,null,null,null);
if b#>>'{state,e}'<>'517' then raise exception 'limit';end if;
begin perform pg_temp.mine_game(1,2,'buy',1,0,null,null,null);raise exception 'purchase';exception when others then if sqlerrm<>'invalid purchase' then raise;end if;end;
insert into pg_temp.players(id,season,slot,d,best,total) select j,p.season,p.slot,j,j,j from generate_series(3,1000)j cross join pg_temp.players p where p.id=1;
perform pg_temp.regroup();
for i in 0..3 loop
a:=pg_temp.mine_game(1,0,'board',0,i,null,null,null);
if i=0 and (a->>'count')::int not between 29 and 30 then raise exception 'groups';end if;
if i>0 and (a->>'count'<>'1000' or jsonb_array_length(a->'rows')<>30 or a#>>'{rows,0,depth}'<>'1000') then raise exception 'rank';end if;
end loop;
a:=pg_temp.mine_game(1,0,'board',990,1,null,null,null);
if jsonb_array_length(a->'rows')<>10 then raise exception 'page';end if;
end $$;
do $$
declare a jsonb; k int; x int; y int;
begin
for k in 0..1 loop
if k=1 then perform set_config('test.mine_clock','2027-01-04 00:00:00+03',true);end if;
a:=pg_temp.mine_game(1,0,'read',0,0,'test',null,null);
if (a#>>'{state,week}')::int<>2974+k then raise exception 'clock';end if;
if k=1 and (a#>>'{state,summary,earned}'<>'75277' or a#>>'{state,max}'<>'520') then raise exception 'reset %',a;end if;
update pg_temp.players set coins=20000,d=500,h=0,hit=26,credit=24 where id=1;
a:=pg_temp.mine_game(1,(a->>'rev')::bigint,'buy',7,1,null,null,null);
if (a#>>'{state,c}')::int<>20000-2380-k*5460 or a#>>'{state,max}'<>'870' then raise exception 'battery %',a;end if;
a:=pg_temp.mine_game(1,(a->>'rev')::bigint,'dig',3,0,null,null,null);
if (a#>>'{state,earned}')::int<>20000+55250+27-17*k then raise exception 'earned %',a;end if;
end loop;
end $$;
select 'passed' as checks;
rollback;