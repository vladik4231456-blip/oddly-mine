-- Count only server-confirmed strikes, grouped by the Moscow calendar.
create table mine.activity_day (
  player_id bigint references mine.players(id) on delete cascade,
  day date not null,
  joined boolean not null,
  hits bigint not null check (hits >= 0),
  primary key (player_id,day)
);
create index activity_by_day on mine.activity_day(day);
alter table mine.activity_day enable row level security;
revoke all on mine.activity_day from public, anon, authenticated;

create function mine.record_activity() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  delta bigint := 0;
begin
  if tg_op='UPDATE' then
    delta := new.shift_stats[10]::bigint-old.shift_stats[10];
    if coalesce(delta,0)<=0 then return new; end if;
  end if;
  insert into mine.activity_day as a(player_id,day,joined,hits)
  values(new.id,(statement_timestamp() at time zone 'Europe/Moscow')::date,tg_op='INSERT',delta)
  on conflict (player_id,day) do update set hits=a.hits+excluded.hits;
  return new;
exception when others then
  raise warning 'mine analytics skipped (%)',sqlstate;
  return new;
end $$;
revoke all on function mine.record_activity() from public, anon, authenticated;
create trigger record_activity after insert or update of shift_stats on mine.players
for each row execute function mine.record_activity();
