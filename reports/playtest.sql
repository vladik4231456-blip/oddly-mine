-- Run privately in Supabase. Snapshot only. No account IDs or names.
-- Includes existing profiles. Last strike is not a login or a retention cohort.
with stats as (
  select season, d, hit, auto, (cap-500-bonus)/50 as batteries,
         (to_timestamp(stamp/1000.0) at time zone 'Europe/Moscow')::date as last_dig,
         (now() at time zone 'Europe/Moscow')::date as today,
         invited_by is not null as referred, mine.season_earned(p) earned
  from mine.players p
)
select season-2973 as season_no, count(*) as profiles,
 count(*) filter(where last_dig=today) as dug_today,
 count(*) filter(where d>0) as broke_block,
 count(*) filter(where hit>1) as bought_pick,
 count(*) filter(where batteries>0) as bought_energy,
 count(*) filter(where auto=1) as bought_hold,
 count(*) filter(where referred) as invited,
 percentile_disc(0.5) within group(order by d) as median_depth,
 max(d) as best_depth, sum(earned) as earned_coins
from stats group by season order by season desc;