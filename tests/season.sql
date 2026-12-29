-- Run against an isolated test database or with transaction rollback.
begin;
do $test$
declare
 sl int:=floor((extract(epoch from transaction_timestamp())+10800)/21600);
 wk int:=(sl+12)/28;
 v jsonb; p mine.players%rowtype;
begin
 if exists(select from mine.players where id between -991005 and -991001) then raise exception 'test id conflict'; end if;
 insert into mine.players(id,season,slot,league,group_id,d,coins,hit,auto,cap,e,bonus,total,best,found,stamp)
 select -991000-i,wk-1,sl-1,2,991,60-i,100,2,1,570,23,20,185,80,array[5,12],i
 from generate_series(1,5) as i;
 -- 100 remaining + 10 pick + 40 capacity + 35 auto = 185 earned.
 select * into p from mine.players where id=-991001;
 if mine.season_earned(p)<>185 then raise exception 'earnings'; end if;
 perform mine.advance(wk,sl);
 if (select count(*) from mine.results where player between -991005 and -991001 and earned=185)<>5 then raise exception 'archive';end if;
 select * into p from mine.players where id=-991001;
 if p.league<>3 or p.d<>0 or p.coins<>0 or p.hit<>1 or p.cap<>520 or p.e<>520 or p.best<>80 or p.found<>array[5,12] or p.total<>185 or p.bonus<>20 then raise exception 'reset or promotion';end if;
 if (p.summary->>'earned')::int<>185 or (p.summary->>'place')::int<>1 or (p.summary->>'nextLeague')::int<>3 or (p.summary->>'seen')::boolean then raise exception 'summary';end if;
 if (select league from mine.players where id=-991005)<>1 then raise exception 'demotion';end if;
 perform mine.advance(wk,sl);
 if (select count(*) from mine.results where player between -991005 and -991001)<>5 then raise exception 'duplicate archive';end if;
 v:=public.mine_game(-991001,0,'read',0,0,'Test',null,null);
 if (v#>>'{state,seasons}')::int<>1 or (v#>>'{state,bestLeague}')::int<>3 or (v#>>'{state,bestPlace}')::int<>1 or (v#>>'{state,earned}')::int<>0 then raise exception 'history';end if;
 v:=public.mine_game(-991001,0,'read',wk-1-2973,91,'Test',null,null);
 if not (v#>>'{state,summary,seen}')::boolean then raise exception 'ack';end if;
 v:=public.mine_game(-991001,0,'read',wk-1-2973,91,'Test',null,null);
 if not (v#>>'{state,summary,seen}')::boolean or (v#>>'{state,seasons}')::int<>1 then raise exception 'ack retry';end if;
 if (select (summary->>'seen')::boolean from mine.players where id=-991002) then raise exception 'cross-account ack';end if;
end $test$;
select 'season rollover, history and acknowledgement tests passed' as result;
rollback;
