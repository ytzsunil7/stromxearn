-- STROMXEARN starter schema
-- Run only in the dedicated STROMXEARN Supabase project after reviewing.
-- No cash payouts or redemption tables are included.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Member' check (char_length(display_name) between 1 and 40),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.activities (
  id text primary key,
  title text not null,
  category text not null check (category in ('Learning','Creative','Community')),
  description text not null,
  points integer not null check (points between 1 and 100),
  icon text not null default '📘',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.point_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_id text references public.activities(id) on delete set null,
  points integer not null check (points > 0 and points <= 100),
  event_type text not null default 'activity_completion' check (event_type = 'activity_completion'),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.activities enable row level security;
alter table public.point_events enable row level security;

drop policy if exists "Members read own profile" on public.profiles;
create policy "Members read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

drop policy if exists "Members create own profile" on public.profiles;
create policy "Members create own profile" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);

drop policy if exists "Members update own profile" on public.profiles;
create policy "Members update own profile" on public.profiles
  for update to authenticated using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists "Anyone can read active activities" on public.activities;
create policy "Anyone can read active activities" on public.activities
  for select to anon, authenticated using (is_active = true);

drop policy if exists "Members read own point history" on public.point_events;
create policy "Members read own point history" on public.point_events
  for select to authenticated using ((select auth.uid()) = user_id);

-- Remove broad default table grants, then add only the privileges required.
-- RLS still governs every accessible row.
revoke all privileges on table public.activities from anon, authenticated;
revoke all privileges on table public.profiles from anon, authenticated;
revoke all privileges on table public.point_events from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.activities to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select on public.point_events to authenticated;

insert into public.activities (id,title,category,description,points,icon)
values
 ('learn','Daily learning quiz','Learning','Answer a short general-knowledge question and review the explanation.',20,'📘'),
 ('skill','Learn a digital skill','Learning','Explore a beginner-friendly lesson about online safety or technology.',25,'🧠'),
 ('idea','Creative idea challenge','Creative','Write an original idea for a story, game or helpful project.',30,'✍️'),
 ('plan','Content planning practice','Creative','Make a simple outline for an original educational post.',25,'🎬'),
 ('kind','Community kindness challenge','Community','Think of one helpful action you can take offline in your community.',15,'🌱'),
 ('privacy','Online privacy check','Learning','Review a short checklist for keeping personal information safe.',20,'🔒')
on conflict (id) do update set
 title=excluded.title, category=excluded.category, description=excluded.description,
 points=excluded.points, icon=excluded.icon, is_active=true;

-- IMPORTANT:
-- Do not grant clients INSERT/UPDATE/DELETE on point_events.
-- Award points only from a reviewed server-side function after validating completion.
-- Admin permissions must use trusted app_metadata/server-side authorization, never user_metadata.
