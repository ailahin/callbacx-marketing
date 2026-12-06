-- Migration 0026: Task Templates
-- Save reusable task configurations for one-click creation

------------------------------------------------------------
-- task_templates table
------------------------------------------------------------

create table public.task_templates (
  id uuid not null default gen_random_uuid(),
  name text not null,
  description text,
  title_template text not null default 'Task',
  priority text not null default 'normal',
  category_id uuid references public.task_categories(id) on delete set null,
  tags jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  is_default boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  deleted_at timestamptz,
  constraint task_templates_pkey primary key (id),
  constraint task_templates_name_not_empty check (char_length(trim(name)) > 0)
);

create index idx_task_templates_created_by on public.task_templates(created_by) where deleted_at is null;
create index idx_task_templates_sort_order on public.task_templates(sort_order) where deleted_at is null;
create index idx_task_templates_created_at on public.task_templates(created_at desc) where deleted_at is null;

------------------------------------------------------------
-- Updated at trigger
------------------------------------------------------------

create trigger set_task_templates_updated_at
  before update on public.task_templates
  for each row
  execute function public.set_updated_at();

------------------------------------------------------------
-- RLS Policies
------------------------------------------------------------

alter table public.task_templates enable row level security;

drop policy if exists "Admins can view all task templates" on public.task_templates;
drop policy if exists "Admins can insert task templates" on public.task_templates;
drop policy if exists "Admins can update task templates" on public.task_templates;
drop policy if exists "Admins can delete task templates" on public.task_templates;

create policy "Admins can view all task templates"
  on public.task_templates for select
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can insert task templates"
  on public.task_templates for insert
  with check (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can update task templates"
  on public.task_templates for update
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can delete task templates"
  on public.task_templates for delete
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

------------------------------------------------------------
-- Default templates (seeded)
------------------------------------------------------------

insert into public.task_templates (name, description, title_template, priority, tags, sort_order, is_default, created_at, updated_at)
values
  ('Follow Up', 'Follow up with a contact after initial outreach', 'Follow up with {{contact}}', 'normal', '["follow-up"]', 0, true, timezone('utc'::text, now()), timezone('utc'::text, now())),
  ('Brand Outreach', 'Reach out to a new brand for partnership', 'Outreach to {{brand}}', 'high', '["outreach", "brand"]', 1, true, timezone('utc'::text, now()), timezone('utc'::text, now())),
  ('Content Review', 'Review influencer content before publishing', 'Review content from {{influencer}}', 'normal', '["review"]', 2, true, timezone('utc'::text, now()), timezone('utc'::text, now())),
  ('Campaign Report', 'Prepare and send campaign performance report', 'Campaign report: {{campaign}}', 'urgent', '["report", "admin"]', 3, true, timezone('utc'::text, now()), timezone('utc'::text, now())),
  ('Invoice Follow-up', 'Chase unpaid invoice from partner', 'Invoice follow-up: {{partner}}', 'high', '["follow-up", "admin"]', 4, true, timezone('utc'::text, now()), timezone('utc'::text, now()))
on conflict do nothing;

------------------------------------------------------------
-- Comments
------------------------------------------------------------

comment on table public.task_templates is 'Reusable task templates for one-click task creation.';
comment on column public.task_templates.title_template is 'Template for task title. Supports {{placeholder}} replacement.';
comment on column public.task_templates.is_default is 'Whether this is a built-in default template.';
comment on column public.task_templates.sort_order is 'Manual sort order for template list.';
