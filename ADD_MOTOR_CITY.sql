-- Add a second community (Motor City) and keep all existing data in
-- Arabian Ranches. Run once in Supabase → SQL Editor.
--
-- folks keeps communities fully separate: members only see listings,
-- wanted posts and neighbours from their own community. The app scopes
-- everything by profiles.community_id / items.community_id /
-- item_requests.community_id, so this migration just (1) creates the new
-- community row and (2) backfills any rows that don't yet have a community
-- so they stay visible in Arabian Ranches.

-- 1) Create the Motor City community (no duplicate if it already exists).
insert into public.communities (name)
select 'Motor City'
where not exists (select 1 from public.communities where name = 'Motor City');

-- 2) Backfill anything missing a community → Arabian Ranches.
--    (Harmless to re-run; only touches NULL rows.)
with ar as (
  select id from public.communities where name = 'Arabian Ranches' limit 1
)
update public.profiles p
   set community_id = ar.id
  from ar
 where p.community_id is null;

with ar as (
  select id from public.communities where name = 'Arabian Ranches' limit 1
)
update public.items i
   set community_id = ar.id
  from ar
 where i.community_id is null;

with ar as (
  select id from public.communities where name = 'Arabian Ranches' limit 1
)
update public.item_requests r
   set community_id = ar.id
  from ar
 where r.community_id is null;

-- Check:
-- select name, count(p.id) as members
--   from public.communities c
--   left join public.profiles p on p.community_id = c.id
--   group by name order by name;
