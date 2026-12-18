-- WorkRadar onboarding answers. Run once in the Supabase SQL editor (project bclgdeqhgkjitabxgwhr).
-- Anonymous visitors can only INSERT. Nobody can read, change or delete rows with the anon key;
-- read them in the Supabase dashboard (Table Editor), which uses your own login.

create table if not exists public.onboarding_responses (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  visitor_id  text not null check (char_length(visitor_id) <= 64),
  status      text not null check (status in ('completed', 'skipped')),
  last_step   smallint not null check (last_step between 1 and 4),
  tools       text[] not null default '{}' check (cardinality(tools) <= 10),
  roles       text[] not null default '{}' check (cardinality(roles) <= 50),
  team_size   smallint not null default 0 check (team_size between 0 and 50),
  flags       text[] not null default '{}' check (cardinality(flags) <= 10)
);

alter table public.onboarding_responses enable row level security;

-- Insert-only for anonymous visitors. No select, update or delete policies, so those are denied.
drop policy if exists "anon can insert onboarding" on public.onboarding_responses;
create policy "anon can insert onboarding"
  on public.onboarding_responses
  for insert
  to anon
  with check (true);

grant insert on public.onboarding_responses to anon;
