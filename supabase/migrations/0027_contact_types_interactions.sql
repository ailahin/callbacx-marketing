-- Migration 0027: Contact Types (Brand vs Influencer) + Interaction Log

------------------------------------------------------------
-- Add contact_type and type-specific fields to contacts
------------------------------------------------------------

alter table public.contacts
  add column if not exists contact_type text check (contact_type in ('brand', 'influencer', 'general'));

-- Brand-specific fields
alter table public.contacts
  add column if not exists company_name text,
  add column if not exists decision_maker_name text,
  add column if not exists industry text,
  add column if not exists budget_range text,
  add column if not exists company_size text,
  add column if not exists website text,
  add column if not exists partnership_type text check (partnership_type in ('sponsorship', 'affiliate', 'product_seeding', 'collaboration', 'other'));

-- Influencer-specific fields
alter table public.contacts
  add column if not exists platform text check (platform in ('instagram', 'tiktok', 'youtube', 'twitter', 'linkedin', 'facebook', 'other')),
  add column if not exists follower_count integer,
  add column if not exists niche text,
  add column if not exists engagement_rate text,
  add column if not exists audience_demographics text,
  add column if not exists media_kit_url text;

-- Outreach tracking fields (shared)
alter table public.contacts
  add column if not exists outreach_status text check (outreach_status in ('not_contacted', 'contacted', 'replied', 'meeting_booked', 'deal_closed', 'not_interested')) default 'not_contacted',
  add column if not exists last_contacted_at timestamptz,
  add column if not exists next_follow_up_at timestamptz,
  add column if not exists contact_frequency text check (contact_frequency in ('daily', 'weekly', 'monthly')) default 'weekly',
  add column if not exists total_calls integer not null default 0,
  add column if not exists total_emails integer not null default 0;

create index idx_contacts_contact_type on public.contacts(contact_type) where deleted_at is null;
create index idx_contacts_outreach_status on public.contacts(outreach_status) where deleted_at is null;
create index idx_contacts_next_follow_up on public.contacts(next_follow_up_at) where next_follow_up_at is not null;
create index idx_contacts_last_contacted on public.contacts(last_contacted_at desc) where last_contacted_at is not null;

------------------------------------------------------------
-- contact_interactions table (interaction log per contact)
------------------------------------------------------------

create table public.contact_interactions (
  id uuid not null default gen_random_uuid(),
  contact_id uuid not null references public.contacts(id) on delete cascade,
  interaction_type text not null check (interaction_type in ('email', 'call', 'meeting', 'note')),
  subject text,
  summary text,
  outcome text check (outcome in ('positive', 'neutral', 'negative', 'pending')),
  contacted_by uuid references public.profiles(id) on delete set null,
  contacted_by_name text,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  constraint contact_interactions_pkey primary key (id)
);

create index idx_contact_interactions_contact_id on public.contact_interactions(contact_id);
create index idx_contact_interactions_created_at on public.contact_interactions(created_at desc);
create index idx_contact_interactions_type on public.contact_interactions(interaction_type);

------------------------------------------------------------
-- Updated at trigger for contacts (already exists, re-added for safety)
------------------------------------------------------------

drop trigger if exists set_contacts_updated_at on public.contacts;
create trigger set_contacts_updated_at
  before update on public.contacts
  for each row
  execute function public.set_updated_at();

------------------------------------------------------------
-- Updated at trigger for contact_interactions
------------------------------------------------------------

drop trigger if exists set_contact_interactions_updated_at on public.contact_interactions;
create trigger set_contact_interactions_updated_at
  before update on public.contact_interactions
  for each row
  execute function public.set_updated_at();

------------------------------------------------------------
-- RLS Policies for contact_interactions
------------------------------------------------------------

alter table public.contact_interactions enable row level security;

drop policy if exists "Admins can view all contact interactions" on public.contact_interactions;
drop policy if exists "Admins can insert contact interactions" on public.contact_interactions;
drop policy if exists "Admins can update contact interactions" on public.contact_interactions;
drop policy if exists "Admins can delete contact interactions" on public.contact_interactions;

create policy "Admins can view all contact interactions"
  on public.contact_interactions for select
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can insert contact interactions"
  on public.contact_interactions for insert
  with check (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can update contact interactions"
  on public.contact_interactions for update
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can delete contact interactions"
  on public.contact_interactions for delete
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

------------------------------------------------------------
-- Comments
------------------------------------------------------------

comment on column public.contacts.contact_type is 'Type of contact: brand, influencer, or general.';
comment on column public.contacts.outreach_status is 'Current outreach status for daily tracking.';
comment on column public.contacts.next_follow_up_at is 'Next scheduled follow-up date.';
comment on column public.contacts.contact_frequency is 'How often to contact this person.';
comment on table public.contact_interactions is 'Log of all interactions (email, call, meeting, note) with each contact.';
