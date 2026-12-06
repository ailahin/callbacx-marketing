-- Migration 0025: Task Categories (user-definable, not static)
-- Allows admins to create, rename, and manage their own task categories

------------------------------------------------------------
-- task_categories table
------------------------------------------------------------

create table public.task_categories (
  id uuid not null default gen_random_uuid(),
  name text not null,
  color text not null default '#3b82f6', -- hex color for UI badges
  sort_order integer not null default 0,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  deleted_at timestamptz,
  constraint task_categories_pkey primary key (id),
  constraint task_categories_name_not_empty check (char_length(trim(name)) > 0)
);

create index idx_task_categories_created_by on public.task_categories(created_by) where deleted_at is null;
create index idx_task_categories_sort_order on public.task_categories(sort_order) where deleted_at is null;
create index idx_task_categories_created_at on public.task_categories(created_at desc) where deleted_at is null;

------------------------------------------------------------
-- Updated at trigger
------------------------------------------------------------

create trigger set_task_categories_updated_at
  before update on public.task_categories
  for each row
  execute function public.set_updated_at();

------------------------------------------------------------
-- Add category_id to tasks table
------------------------------------------------------------

alter table public.tasks
  add column if not exists category_id uuid references public.task_categories(id) on delete set null;

create index idx_tasks_category_id on public.tasks(category_id) where deleted_at is null;

------------------------------------------------------------
-- RLS Policies for task_categories
------------------------------------------------------------

alter table public.task_categories enable row level security;

drop policy if exists "Admins can view all task categories" on public.task_categories;
drop policy if exists "Admins can insert task categories" on public.task_categories;
drop policy if exists "Admins can update task categories" on public.task_categories;
drop policy if exists "Admins can delete task categories" on public.task_categories;

create policy "Admins can view all task categories"
  on public.task_categories for select
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can insert task categories"
  on public.task_categories for insert
  with check (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can update task categories"
  on public.task_categories for update
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

create policy "Admins can delete task categories"
  on public.task_categories for delete
  using (
    exists (
      select 1 from public.profile_user_roles pur
      join public.user_roles ur on ur.id = pur.role_id
      where pur.profile_id = auth.uid()
      and ur.slug in ('platform_admin', 'moderator', 'staff')
    )
  );

------------------------------------------------------------
-- Default categories (seeded for new installations)
------------------------------------------------------------

insert into public.task_categories (name, color, sort_order, created_at, updated_at)
values
  ('General', '#6b7280', 0, timezone('utc'::text, now()), timezone('utc'::text, now())),
  ('Follow-up', '#3b82f6', 1, timezone('utc'::text, now()), timezone('utc'::text, now())),
  ('Outreach', '#8b5cf6', 2, timezone('utc'::text, now()), timezone('utc'::text, now())),
  ('Review', '#f59e0b', 3, timezone('utc'::text, now()), timezone('utc'::text, now())),
  ('Admin', '#ef4444', 4, timezone('utc'::text, now()), timezone('utc'::text, now()))
on conflict do nothing;

------------------------------------------------------------
-- Comments
------------------------------------------------------------

comment on table public.task_categories is 'User-definable task categories. Admins can create, rename, and organize their own categories.';
comment on column public.task_categories.color is 'Hex color code used for category badges in the UI.';
comment on column public.task_categories.sort_order is 'Manual sort order for displaying categories.';
comment on column public.tasks.category_id is 'Optional reference to a user-defined task category.';
