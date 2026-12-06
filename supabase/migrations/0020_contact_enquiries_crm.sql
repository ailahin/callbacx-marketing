-- Migration 0020: Add CRM columns to contact_enquiries
-- Status, priority, assignment, notes for admin management

------------------------------------------------------------
-- Add CRM columns to contact_enquiries
------------------------------------------------------------

alter table public.contact_enquiries
  add column if not exists status public.enquiry_status not null default 'new',
  add column if not exists priority public.enquiry_priority not null default 'normal',
  add column if not exists assigned_to uuid references public.profiles(id) on delete set null,
  add column if not exists notes jsonb default '[]'::jsonb,
  add column if not exists updated_at timestamptz not null default timezone('utc'::text, now()),
  add column if not exists deleted_at timestamptz;

-- Add indexes for CRM columns
create index if not exists idx_contact_enquiries_status on public.contact_enquiries(status) where deleted_at is null;
create index if not exists idx_contact_enquiries_priority on public.contact_enquiries(priority) where deleted_at is null;
create index if not exists idx_contact_enquiries_assigned on public.contact_enquiries(assigned_to) where deleted_at is null;

------------------------------------------------------------
-- Updated at trigger
------------------------------------------------------------

drop trigger if exists set_contact_enquiries_updated_at on public.contact_enquiries;

create trigger set_contact_enquiries_updated_at
  before update on public.contact_enquiries
  for each row
  execute function public.set_updated_at();

------------------------------------------------------------
-- RLS Policies (ensure they exist)
------------------------------------------------------------

-- Contact Enquiries: Admins can do everything
alter table public.contact_enquiries enable row level security;

-- Drop existing policies if they exist and recreate
drop policy if exists "Admins can view all contact enquiries" on public.contact_enquiries;
drop policy if exists "Admins can insert contact enquiries" on public.contact_enquiries;
drop policy if exists "Admins can update contact enquiries" on public.contact_enquiries;

create policy "Admins can view all contact enquiries"
  on public.contact_enquiries for select
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can insert contact enquiries"
  on public.contact_enquiries for insert
  with check (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can update contact enquiries"
  on public.contact_enquiries for update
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

comment on table public.contact_enquiries is 'General contact form enquiries from the website. Managed by admin staff with full CRM features.';
comment on column public.contact_enquiries.status is 'Enquiry status: new, reviewing, contacted, qualified, converted, spam, archived';
comment on column public.contact_enquiries.priority is 'Enquiry priority: low, normal, high, urgent';
comment on column public.contact_enquiries.assigned_to is 'Staff member assigned to this enquiry';
comment on column public.contact_enquiries.notes is 'Array of admin notes: [{id, admin_id, admin_name, note, created_at}]';
comment on column public.contact_enquiries.updated_at is 'Last update timestamp';
comment on column public.contact_enquiries.deleted_at is 'Soft delete timestamp';