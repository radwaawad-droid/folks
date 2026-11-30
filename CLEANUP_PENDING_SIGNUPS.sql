-- ============================================================================
-- folks · clean up abandoned "Pending sign-up" members
-- ============================================================================
-- These are people who started signing up (so Supabase created an auth account
-- and a blank profile row) but never confirmed their email or finished
-- onboarding. They show as "Pending sign-up" in the admin members list.
--
-- This targets accounts that:
--   • never confirmed their email  (email_confirmed_at IS NULL), and
--   • are older than 3 days         (so someone mid-signup today is left alone).
--
-- Deleting the auth account also frees that email, so the neighbour can sign up
-- again cleanly later. Google sign-ins and real members are NOT touched
-- (their email is already confirmed).
--
-- Run this in Supabase → SQL Editor. Adjust '3 days' if you want a different
-- window. STEP 1 is a safe preview — look at it before running STEP 2.
-- ============================================================================

-- STEP 1 — PREVIEW: who would be removed (read-only, run this first)
select u.id,
       u.email,
       u.created_at,
       u.email_confirmed_at,
       p.full_name,
       p.sub_area
from auth.users u
left join public.profiles p on p.id = u.id
where u.email_confirmed_at is null
  and u.created_at < now() - interval '3 days'
order by u.created_at;

-- ----------------------------------------------------------------------------
-- STEP 2 — DELETE: remove those accounts. Run only after checking STEP 1.
-- Profiles first (child rows), then the auth users (frees the email).
-- ----------------------------------------------------------------------------

-- 2a. remove their blank profile rows
delete from public.profiles
where id in (
  select id from auth.users
  where email_confirmed_at is null
    and created_at < now() - interval '3 days'
);

-- 2b. remove the abandoned auth accounts
delete from auth.users
where email_confirmed_at is null
  and created_at < now() - interval '3 days';
