-- Migration 0021: Email Logs for Enquiry Communication Tracking
-- Tracks all outbound/inbound emails per enquiry

------------------------------------------------------------
-- email_logs table
------------------------------------------------------------

create table public.email_logs (
  id uuid not null default gen_random_uuid(),
  enquiry_type text not null check (enquiry_type in ('influencer', 'brand', 'general')),
  enquiry_id uuid not null,
  direction text not null check (direction in ('outbound', 'inbound')),
  to_email text not null,
  from_email text not null,
  cc text[],
  bcc text[],
  subject text not null,
  body_text text,
  body_html text,
  template_key text, -- 'welcome', 'followup', 'proposal', 'rejection', 'custom'
  sent_by uuid references public.profiles(id) on delete set null,
  sent_at timestamptz,
  status text not null default 'pending' check (status in ('pending', 'sent', 'delivered', 'opened', 'clicked', 'bounced', 'failed')),
  provider_message_id text, -- Resend/SendGrid message ID
  provider_response jsonb, -- full provider response
  opened_at timestamptz,
  clicked_at timestamptz,
  error_message text,
  metadata jsonb default '{}'::jsonb, -- tracking pixels, custom data
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  constraint email_logs_pkey primary key (id)
);

create index idx_email_logs_enquiry on public.email_logs(enquiry_type, enquiry_id);
create index idx_email_logs_status on public.email_logs(status) where status in ('pending', 'sent');
create index idx_email_logs_provider_id on public.email_logs(provider_message_id) where provider_message_id is not null;
create index idx_email_logs_sent_at on public.email_logs(sent_at desc) where sent_at is not null;

------------------------------------------------------------
-- Updated at trigger
------------------------------------------------------------

create trigger set_email_logs_updated_at
  before update on public.email_logs
  for each row
  execute function public.set_updated_at();

------------------------------------------------------------
-- RLS Policies
------------------------------------------------------------

alter table public.email_logs enable row level security;

drop policy if exists "Admins can view all email logs" on public.email_logs;
drop policy if exists "Admins can insert email logs" on public.email_logs;
drop policy if exists "Admins can update email logs" on public.email_logs;

create policy "Admins can view all email logs"
  on public.email_logs for select
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can insert email logs"
  on public.email_logs for insert
  with check (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can update email logs"
  on public.email_logs for update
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

comment on table public.email_logs is 'Email communication log for all enquiry types. Tracks sent/received emails with delivery status.';
comment on column public.email_logs.direction is 'outbound = sent by staff, inbound = received from enquirer';
comment on column public.email_logs.template_key is 'Template used: welcome, followup, proposal, rejection, custom';
comment on column public.email_logs.status is 'Email delivery status';
comment on column public.email_logs.provider_message_id is 'Resend/SendGrid message ID for webhook correlation';