create or replace function public.mine_game(uid bigint,expected bigint,cmd text,n int,idx int,nick text,pic text,invite text)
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
      'bonus',me.bonus,'code','r_'||replace(me.invite_code::text,'-',''),'league',me.league,'group',me.group_id,'shared',me.nickname is not null));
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
revoke all on function public.mine_game(bigint,bigint,text,int,int,text,text,text) from public,anon,authenticated;
grant execute on function public.mine_game(bigint,bigint,text,int,int,text,text,text) to service_role;