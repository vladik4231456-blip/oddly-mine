alter table mine.players add column nickname text, add column photo text, add column alias_no bigint generated always as identity;
create index mine_groups on mine.players(league,group_id);
create index mine_seasons on mine.players(season);
create function mine.zones(size int,lvl int) returns table(up int,down int)
language sql immutable set search_path='' as $$
select case when lvl=5 or size<2 then 0 when size<10 then 1 when size<20 then 2 else 3 end,
case when lvl=1 or size<5 then 0 when size<10 then 1 when size<20 then 2 else 3 end
$$;
create function mine.regroup() returns void language sql set search_path='' as $$
with numbered as (
 select id,row_number() over(partition by league order by random()) as pos,
 (count(*) over(partition by league)+29)/30 as groups_n from mine.players
)
update mine.players p set group_id=1+(pos-1)%groups_n from numbered where numbered.id=p.id
$$;
select mine.regroup();
create function mine.advance(w int,sl int) returns void language plpgsql set search_path='' as $$
begin
 if not exists(select from mine.players where season<w) then return;end if;
 perform pg_advisory_xact_lock(60406);
 if not exists(select from mine.players where season<w) then return;end if;
 insert into mine.results(player,season,depth,league,group_id)
 select id,season,d,league,group_id from mine.players where season<w and season>=0;
 with ranked as (
 select id,row_number() over(partition by season,league,group_id order by d desc, stamp,alias_no) as pos,
 count(*) over(partition by season,league,group_id)::int as num,league as lvl
 from mine.players where season<w
 ), movements as (
 select ranked.*,up,down from ranked cross join lateral mine.zones(num,lvl)
 )
 update mine.players p set
 summary=jsonb_build_object('number',season-2973,'depth',d,'coins',coins,'hit',hit,'max',cap,'place',pos,'league',p.league),
 league=p.league+case when pos<=up and d>0 then 1 when pos>num-down then -1 else 0 end,
 season=w,slot=sl,d=0,h=0,cap=500,e=500,hit=1,auto=0,coins=0,rev=rev+1
 from movements m where m.id=p.id;
 perform mine.regroup();
end $$;
create function public.mine_play(uid bigint,expected bigint,cmd text,n int,idx int,nick text,pic text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 sl int:=floor((extract(epoch from clock_timestamp())+10800)/21600);
 wk int:=(sl+12)/28;
 result jsonb; me mine.players%rowtype; grp bigint;
begin
 perform mine.advance(wk,sl);
 if not exists(select from mine.players where id=uid) then
   perform pg_advisory_xact_lock(60406);
   select group_id into grp from mine.players where league=1 group by group_id having count(*)<30 order by count(*),random() limit 1;
   if grp is null then select coalesce(max(group_id),0)+1 into grp from mine.players where league=1;end if;
   insert into mine.players(id,season,slot,group_id,rev) values(uid,wk,sl,grp,1) on conflict do nothing;
 end if;
 if cmd='share' then
   update mine.players set nickname=case when n=1 then left(nick,32) end,
    photo=case when n=1 then left(pic,1024) end where id=uid;
 end if;
 result:=public.mine_turn(uid,expected,case when cmd in ('dig','buy') then cmd else 'read' end,n,idx);
 select * into me from mine.players where id=uid;
 if cmd not in ('board','share') then
   return result || jsonb_build_object('state',(result->'state')||jsonb_build_object('league',me.league,'group',me.group_id,'shared',me.nickname is not null));
 end if;
 if idx not between 0 and 3 then raise exception 'invalid tab';end if;
 with ranked as (
 select p.*,row_number() over(order by case idx when 2 then best when 3 then total else d end desc,stamp,alias_no) as pos
 from mine.players p where idx<>0 or (league=me.league and group_id=me.group_id)
 ), entries as (
 select pos,id=uid as own,jsonb_build_object('rank',pos,'self',id=uid,'name',coalesce(nickname,'Шахтёр №'||alias_no),
 'avatar',photo,'league',league,'depth',d,'best',best,'coins',total,'found',cardinality(ranked.found)) as item from ranked
 ), stats as (select count(*)::int as num from entries)
 select jsonb_build_object('count',num,'up',up,'down',down,'league',me.league,'group',me.group_id,'shared',me.nickname is not null,
 'self',(select item from entries where own),
 'rows',coalesce((select jsonb_agg(item order by pos) from entries where pos between 1+case when cmd='share' then 0 else greatest(0,n)::bigint end and 30+case when cmd='share' then 0 else greatest(0,n)::bigint end),'[]'::jsonb))
 into result from stats cross join lateral mine.zones(num,me.league);
 return result;
end $$;
revoke all on function public.mine_play(bigint,bigint,text,int,int,text,text) from public,anon,authenticated;
grant execute on function public.mine_play(bigint,bigint,text,int,int,text,text) to service_role;