-- STROMXEARN schema for the existing stromx-ai Supabase project.
-- All objects use the stromxearn_ prefix; unrelated tables are not modified.
-- No cash payout, payment, or redemption tables are created.

create extension if not exists pgcrypto;

create table if not exists public.stromxearn_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Member'
    check (char_length(display_name) between 1 and 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.stromxearn_activities (
  id text primary key,
  title text not null,
  category text not null check (category in ('Learning','Creative','Community')),
  description text not null,
  points integer not null check (points between 1 and 100),
  icon text not null default '📘',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.stromxearn_point_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_id text references public.stromxearn_activities(id) on delete set null,
  points integer not null check (points > 0 and points <= 100),
  event_type text not null default 'activity_completion'
    check (event_type = 'activity_completion'),
  created_at timestamptz not null default now()
);

-- Private creative/community submissions. No client-side status or point writes.
create table if not exists public.stromxearn_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_id text not null references public.stromxearn_activities(id) on delete restrict,
  title text not null check (char_length(title) between 3 and 80),
  content text not null check (char_length(content) between 20 and 1500),
  status text not null default 'pending' check (status in ('pending','reviewed')),
  created_at timestamptz not null default now()
);

alter table public.stromxearn_profiles enable row level security;
alter table public.stromxearn_activities enable row level security;
alter table public.stromxearn_point_events enable row level security;
alter table public.stromxearn_submissions enable row level security;

drop policy if exists "STROMXEARN members read own profile" on public.stromxearn_profiles;
create policy "STROMXEARN members read own profile" on public.stromxearn_profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "STROMXEARN members create own profile" on public.stromxearn_profiles;
create policy "STROMXEARN members create own profile" on public.stromxearn_profiles
  for insert to authenticated with check ((select auth.uid()) = id);

drop policy if exists "STROMXEARN members update own profile" on public.stromxearn_profiles;
create policy "STROMXEARN members update own profile" on public.stromxearn_profiles
  for update to authenticated using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "STROMXEARN anyone read active activities" on public.stromxearn_activities;
create policy "STROMXEARN anyone read active activities" on public.stromxearn_activities
  for select to anon, authenticated using (is_active = true);

drop policy if exists "STROMXEARN members read own point history" on public.stromxearn_point_events;
create policy "STROMXEARN members read own point history" on public.stromxearn_point_events
  for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "STROMXEARN members read own submissions" on public.stromxearn_submissions;
create policy "STROMXEARN members read own submissions" on public.stromxearn_submissions
  for select to authenticated using ((select auth.uid()) = user_id);

create unique index if not exists stromxearn_one_completion_per_activity
  on public.stromxearn_point_events (user_id, activity_id)
  where activity_id is not null and event_type = 'activity_completion';
create index if not exists stromxearn_submissions_user_created
  on public.stromxearn_submissions (user_id, created_at desc);

revoke all privileges on table public.stromxearn_activities from anon, authenticated;
revoke all privileges on table public.stromxearn_profiles from anon, authenticated;
revoke all privileges on table public.stromxearn_point_events from anon, authenticated;
revoke all privileges on table public.stromxearn_submissions from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.stromxearn_activities to anon, authenticated;
grant select, insert, update on public.stromxearn_profiles to authenticated;
grant select on public.stromxearn_point_events to authenticated;
grant select on public.stromxearn_submissions to authenticated;

insert into public.stromxearn_activities (id,title,category,description,points,icon)
values
 ('learn','Daily learning quiz','Learning','Answer a short online-safety question and review the explanation.',20,'📘'),
 ('skill','Learn a digital skill','Learning','Explore a beginner-friendly lesson about online safety or technology.',25,'🧠'),
 ('idea','Creative idea challenge','Creative','Write an original idea for a story, game or helpful project.',30,'✍️'),
 ('plan','Content planning practice','Creative','Make a simple outline for an original educational post.',25,'🎬'),
 ('kind','Community kindness challenge','Community','Think of one helpful action you can take offline in your community.',15,'🌱'),
 ('privacy','Online privacy check','Learning','Review a short checklist for keeping personal information safe.',20,'🔒')
on conflict (id) do update set
 title=excluded.title, category=excluded.category, description=excluded.description,
 points=excluded.points, icon=excluded.icon, is_active=true;

-- Trusted adult reviewer authorization is private and server-only.
create schema if not exists stromxearn_private;
revoke all on schema stromxearn_private from public, anon, authenticated;
grant usage on schema stromxearn_private to service_role;
create table if not exists stromxearn_private.reviewer_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);
alter table stromxearn_private.reviewer_roles enable row level security;
revoke all on stromxearn_private.reviewer_roles from public, anon, authenticated;
grant select, insert, update, delete on stromxearn_private.reviewer_roles to service_role;
alter table public.stromxearn_submissions
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewed_by uuid references auth.users(id) on delete set null;
create index if not exists stromxearn_submissions_status_created
  on public.stromxearn_submissions (status, created_at asc);

-- Never expose a service-role/secret key in browser code or source control.
-- Do not insert reviewer_roles rows for child accounts. A trusted adult owner must
-- explicitly authorize an adult reviewer through a secure server-side process.
