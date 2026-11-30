-- Migration 0018: Influencer and Brand Enquiries
-- Enquiries from influencers and brands wanting to join the platform

------------------------------------------------------------
-- enquiry_status enum
------------------------------------------------------------

create type public.enquiry_status as enum (
  'new',           -- Just received
  'reviewing',     -- Under review
  'contacted',     -- Contacted the enquirer
  'qualified',     -- Qualified as potential customer/creator
  'converted',     -- Converted to brand/creator account
  'spam',          -- Marked as spam
  'archived'       -- Archived/no longer relevant
);

------------------------------------------------------------
-- enquiry_priority enum
------------------------------------------------------------

create type public.enquiry_priority as enum (
  'low',
  'normal',
  'high',
  'urgent'
);

------------------------------------------------------------
-- influencer_enquiries
------------------------------------------------------------

create table public.influencer_enquiries (
  id uuid not null default gen_random_uuid(),
  name text not null,
  email text not null,
  country text,
  platform text not null,
  profile_link text not null,
  other_links text,
  niche text not null,
  audience_size text,
  about text,
  status public.enquiry_status not null default 'new',
  priority public.enquiry_priority not null default 'normal',
  assigned_to uuid references public.profiles(id) on delete set null,
  notes jsonb default '[]'::jsonb, -- array of {id, admin_id, admin_name, note, created_at}
  metadata jsonb default '{}'::jsonb, -- source, utm params, etc.
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  deleted_at timestamptz,
  constraint influencer_enquiries_pkey primary key (id),
  constraint influencer_enquiries_email_not_empty check (char_length(trim(email)) > 0)
);

create index idx_influencer_enquiries_status on public.influencer_enquiries(status) where deleted_at is null;
create index idx_influencer_enquiries_email on public.influencer_enquiries(email) where deleted_at is null;
create index idx_influencer_enquiries_assigned on public.influencer_enquiries(assigned_to) where deleted_at is null;
create index idx_influencer_enquiries_created on public.influencer_enquiries(created_at desc) where deleted_at is null;
create index idx_influencer_enquiries_platform on public.influencer_enquiries(platform) where deleted_at is null;

------------------------------------------------------------
-- brand_enquiries
------------------------------------------------------------

create table public.brand_enquiries (
  id uuid not null default gen_random_uuid(),
  company_name text not null,
  contact_name text not null,
  email text not null,
  website text,
  country text,
  industry text,
  monthly_budget text,
  campaign_goals text,
  how_did_you_hear text,
  message text,
  status public.enquiry_status not null default 'new',
  priority public.enquiry_priority not null default 'normal',
  assigned_to uuid references public.profiles(id) on delete set null,
  notes jsonb default '[]'::jsonb, -- array of {id, admin_id, admin_name, note, created_at}
  metadata jsonb default '{}'::jsonb, -- source, utm params, etc.
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  deleted_at timestamptz,
  constraint brand_enquiries_pkey primary key (id),
  constraint brand_enquiries_email_not_empty check (char_length(trim(email)) > 0)
);

create index idx_brand_enquiries_status on public.brand_enquiries(status) where deleted_at is null;
create index idx_brand_enquiries_email on public.brand_enquiries(email) where deleted_at is null;
create index idx_brand_enquiries_assigned on public.brand_enquiries(assigned_to) where deleted_at is null;
create index idx_brand_enquiries_created on public.brand_enquiries(created_at desc) where deleted_at is null;
create index idx_brand_enquiries_industry on public.brand_enquiries(industry) where deleted_at is null;

------------------------------------------------------------
-- Updated at triggers
------------------------------------------------------------

create trigger set_influencer_enquiries_updated_at
  before update on public.influencer_enquiries
  for each row
  execute function public.set_updated_at();

create trigger set_brand_enquiries_updated_at
  before update on public.brand_enquiries
  for each row
  execute function public.set_updated_at();

------------------------------------------------------------
-- RLS Policies
------------------------------------------------------------

-- Influencer Enquiries: Admins can do everything, others nothing
alter table public.influencer_enquiries enable row level security;

create policy "Admins can view all influencer enquiries"
  on public.influencer_enquiries for select
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can insert influencer enquiries"
  on public.influencer_enquiries for insert
  with check (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can update influencer enquiries"
  on public.influencer_enquiries for update
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

-- Brand Enquiries: Admins can do everything
alter table public.brand_enquiries enable row level security;

create policy "Admins can view all brand enquiries"
  on public.brand_enquiries for select
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can insert brand enquiries"
  on public.brand_enquiries for insert
  with check (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can update brand enquiries"
  on public.brand_enquiries for update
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

comment on table public.influencer_enquiries is 'Influencer sign-up enquiries from the website. Managed by admin staff.';
comment on table public.brand_enquiries is 'Brand sign-up enquiries from the website. Managed by admin staff.';
comment on column public.influencer_enquiries.notes is 'Array of notes: [{id, admin_id, admin_name, note, created_at}]';
comment on column public.brand_enquiries.notes is 'Array of notes: [{id, admin_id, admin_name, note, created_at}]';
