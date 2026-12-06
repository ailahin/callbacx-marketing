-- Migration 0024: Contacts / People Management
-- Separate page for managing people the admin emails, with company, phone, and email history

------------------------------------------------------------
-- contacts table
------------------------------------------------------------

create table public.contacts (
  id uuid not null default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  company text,
  job_title text,
  tags jsonb not null default '[]'::jsonb,
  notes text,
  last_emailed_at timestamptz,
  email_count integer not null default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  deleted_at timestamptz,
  constraint contacts_pkey primary key (id),
  constraint contacts_email_not_empty check (char_length(trim(email)) > 0)
);

create index idx_contacts_email on public.contacts(email) where deleted_at is null;
create index idx_contacts_company on public.contacts(company) where deleted_at is null;
create index idx_contacts_created_by on public.contacts(created_by) where deleted_at is null;
create index idx_contacts_last_emailed on public.contacts(last_emailed_at desc) where last_emailed_at is not null;
create index idx_contacts_created_at on public.contacts(created_at desc) where deleted_at is null;

------------------------------------------------------------
-- Updated at trigger
------------------------------------------------------------

create trigger set_contacts_updated_at
  before update on public.contacts
  for each row
  execute function public.set_updated_at();

------------------------------------------------------------
-- RLS Policies
------------------------------------------------------------

alter table public.contacts enable row level security;

drop policy if exists "Admins can view all contacts" on public.contacts;
drop policy if exists "Admins can insert contacts" on public.contacts;
drop policy if exists "Admins can update contacts" on public.contacts;
drop policy if exists "Admins can delete contacts" on public.contacts;

create policy "Admins can view all contacts"
  on public.contacts for select
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can insert contacts"
  on public.contacts for insert
  with check (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can update contacts"
  on public.contacts for update
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can delete contacts"
  on public.contacts for delete
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

------------------------------------------------------------
-- RPC: increment_contact_email_count
-- Atomically increments email_count and sets last_emailed_at
------------------------------------------------------------

create or replace function public.increment_contact_email_count(contact_id uuid)
returns void as $$
begin
  update public.contacts
  set email_count = coalesce(email_count, 0) + 1,
      last_emailed_at = timezone('utc'::text, now()),
      updated_at = timezone('utc'::text, now())
  where id = contact_id
    and deleted_at is null;
end;
$$ language plpgsql security definer;

------------------------------------------------------------
-- Comments
------------------------------------------------------------

comment on table public.contacts is 'People/contacts the admin communicates with. Tracks email, company, phone, and email history.';
comment on column public.contacts.tags is 'User-definable tags for categorizing contacts (e.g. "VIP", "Follow-up", "Brand").';
comment on column public.contacts.last_emailed_at is 'Last time an email was sent to this contact.';
comment on column public.contacts.email_count is 'Total number of emails sent to this contact.';
