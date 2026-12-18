-- WorkRadar onboarding answers (project bclgdeqhgkjitabxgwhr). Run once in the Supabase SQL editor.
-- Anonymous visitors can only INSERT. Nobody can read rows with the anon key;
-- read them in the Supabase dashboard (Table Editor), which uses your own login.

create table if not exists public.onboarding_responses (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  session_id      text,                 -- random id per browser, not linked to a person
  roles           text[],               -- one role per team member, never names
  connected_tools text[],               -- e.g. {slack,jira}
  flags           text[],               -- e.g. {blockers,missedReplies,overdue}
  team_size       int,
  completed       boolean default false -- false = the visitor pressed Skip for Now
);

alter table public.onboarding_responses enable row level security;

drop policy if exists "anon can insert onboarding" on public.onboarding_responses;
create policy "anon can insert onboarding"
  on public.onboarding_responses
  for insert
  to anon
  with check (true);
