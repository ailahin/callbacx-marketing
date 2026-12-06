-- Migration 0022: Task Management for Admin Portal
-- Tracks to-do items assigned to staff, linked to enquiries/campaigns/brands/creators

------------------------------------------------------------
-- task_status enum
------------------------------------------------------------

create type public.task_status as enum (
  'todo',       -- Not started
  'in_progress',-- Currently being worked on
  'blocked',    -- Stuck waiting on something
  'done',       -- Completed
  'cancelled'   -- No longer needed
);

------------------------------------------------------------
-- task_priority enum
------------------------------------------------------------

create type public.task_priority as enum (
  'low',
  'normal',
  'high',
  'urgent'
);

------------------------------------------------------------
-- tasks table
------------------------------------------------------------

create table public.tasks (
  id uuid not null default gen_random_uuid(),
  title text not null,
  description text,
  status public.task_status not null default 'todo',
  priority public.task_priority not null default 'normal',
  assignee_id uuid references public.profiles(id) on delete set null,
  assigner_id uuid references public.profiles(id) on delete set null,
  due_date timestamptz,
  completed_at timestamptz,
  related_type text check (related_type in ('enquiry', 'campaign', 'brand', 'creator', 'general')),
  related_id uuid,
  tags jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  deleted_at timestamptz,
  constraint tasks_pkey primary key (id)
);

------------------------------------------------------------
-- Indexes
------------------------------------------------------------

create index idx_tasks_assignee on public.tasks(assignee_id) where deleted_at is null;
create index idx_tasks_assigner on public.tasks(assigner_id) where deleted_at is null;
create index idx_tasks_status on public.tasks(status) where deleted_at is null;
create index idx_tasks_priority on public.tasks(priority) where deleted_at is null;
create index idx_tasks_due_date on public.tasks(due_date) where deleted_at is null;
create index idx_tasks_related on public.tasks(related_type, related_id) where deleted_at is null;
create index idx_tasks_created_at on public.tasks(created_at desc) where deleted_at is null;

------------------------------------------------------------
-- Updated at trigger
------------------------------------------------------------

create trigger set_tasks_updated_at
  before update on public.tasks
  for each row
  execute function public.set_updated_at();

------------------------------------------------------------
-- RLS Policies
------------------------------------------------------------

alter table public.tasks enable row level security;

drop policy if exists "Admins can view all tasks" on public.tasks;
drop policy if exists "Staff can view own tasks" on public.tasks;
drop policy if exists "Admins can insert tasks" on public.tasks;
drop policy if exists "Admins can update tasks" on public.tasks;
drop policy if exists "Admins can delete tasks" on public.tasks;

-- Platform admins, moderators, and staff can view all tasks
create policy "Admins can view all tasks"
  on public.tasks for select
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

-- Staff can view tasks assigned to them
create policy "Staff can view own tasks"
  on public.tasks for select
  using (
    assignee_id = auth.uid()
  );

-- Admins and moderators can insert tasks
create policy "Admins can insert tasks"
  on public.tasks for insert
  with check (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

-- Admins and moderators can update tasks
create policy "Admins can update tasks"
  on public.tasks for update
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

-- Admins and moderators can soft-delete tasks
create policy "Admins can delete tasks"
  on public.tasks for delete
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

comment on table public.tasks is 'Admin task management. Tasks can be assigned to staff and linked to enquiries, campaigns, brands, creators, or general items.';
comment on column public.tasks.related_type is 'The type of entity this task is linked to (enquiry, campaign, brand, creator, general).';
comment on column public.tasks.related_id is 'The ID of the linked entity.';
comment on column public.tasks.tags is 'Array of tag strings for filtering and categorization.';
