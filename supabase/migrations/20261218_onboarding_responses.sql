-- WorkRadar onboarding answers (project bclgdeqhgkjitabxgwhr). Run once in the Supabase SQL editor.
-- Anonymous visitors can only INSERT. Nobody can read rows with the anon key;
-- read them in the Supabase dashboard (Table Editor), which uses your own login.

create table if not exists public.onboarding_responses (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  session_id      text,                 -- random id per browser
  full_name       text,                 -- the visitor's own name, from the Welcome step
  email           text,                 -- the visitor's own email, from the Welcome step
  roles           text[],               -- one role per team member, never names
  connected_tools text[],               -- e.g. {slack,jira}
  flags           text[],               -- e.g. {blockers,missedReplies,overdue}
  team_size       int,
  completed       boolean default false -- true when the visitor finished all 4 steps
);

alter table public.onboarding_responses enable row level security;

-- The anon role needs the table privilege as well as the policy, or Supabase answers 401 "permission denied" (42501).
grant usage on schema public to anon;
grant insert on public.onboarding_responses to anon;

drop policy if exists "anon can insert onboarding" on public.onboarding_responses;
create policy "anon can insert onboarding"
  on public.onboarding_responses
  for insert
  to anon
  with check (true);

-- If the table already exists without the name and email columns:
alter table public.onboarding_responses add column if not exists full_name text;
alter table public.onboarding_responses add column if not exists email text;
