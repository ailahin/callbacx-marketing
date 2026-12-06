-- user_sessions table for session tracking and security
-- Run this in Supabase SQL Editor

create table if not exists public.user_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_token_hash text not null,
  device_fingerprint text,
  user_agent text,
  ip inet,
  country_code char(2),
  city text,
  is_current boolean not null default false,
  last_active_at timestamptz not null default now(),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Indexes for common queries
create index if not exists idx_user_sessions_user_id on public.user_sessions(user_id);
create index if not exists idx_user_sessions_token_hash on public.user_sessions(session_token_hash);
create index if not exists idx_user_sessions_expires_at on public.user_sessions(expires_at);
create index if not exists idx_user_sessions_is_current on public.user_sessions(user_id, is_current) where is_current = true;

-- RLS policies
alter table public.user_sessions enable row level security;

-- Users can view their own sessions
create policy "Users can view own sessions"
  on public.user_sessions
  for select
  using (auth.uid() = user_id);

-- Users can delete their own sessions
create policy "Users can delete own sessions"
  on public.user_sessions
  for delete
  using (auth.uid() = user_id);

-- Admins can view all sessions
create policy "Admins can view all sessions"
  on public.user_sessions
  for select
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

-- Admins can delete any session
create policy "Admins can delete any session"
  on public.user_sessions
  for delete
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

-- Service role can insert/update (for middleware tracking)
create policy "Service role can manage sessions"
  on public.user_sessions
  for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');