"use server";

import { createAdminClient } from "@/lib/supabase/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { logAdminActivity } from "@/app/staff-portal/(app)/audit-logs/action";

// ---------------------------------------------------------------------------
// Validation schemas
// ---------------------------------------------------------------------------

const taskStatusSchema = z.enum([
  "todo",
  "in_progress",
  "blocked",
  "done",
  "cancelled",
]);

const taskPrioritySchema = z.enum(["low", "normal", "high", "urgent"]);

const taskFiltersSchema = z.object({
  search: z.string().optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  assignee_id: z.string().uuid().optional(),
  related_type: z.string().optional(),
  related_id: z.string().uuid().optional(),
  limit: z.number().int().positive().max(100).default(25).optional(),
  offset: z.number().int().nonnegative().default(0).optional(),
});

const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  description: z.string().trim().optional(),
  priority: taskPrioritySchema.default("normal"),
  assignee_id: z.string().uuid("Valid assignee required").optional(),
  due_date: z.string().optional().nullable(),
  related_type: z.string().optional(),
  related_id: z.string().uuid().optional().nullable(),
  category_id: z.string().uuid().optional().nullable(),
  tags: z.array(z.string()).default([]),
});

const updateTaskSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  assignee_id: z.string().uuid().nullable().optional(),
  due_date: z.string().optional().nullable(),
  category_id: z.string().uuid().nullable().optional(),
  tags: z.array(z.string()).optional(),
});

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type TaskFilters = z.infer<typeof taskFiltersSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TaskStatus = z.infer<typeof taskStatusSchema>;
export type TaskPriority = z.infer<typeof taskPrioritySchema>;

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assignee_id: string | null;
  assignee_name: string | null;
  assigner_id: string | null;
  assigner_name: string | null;
  due_date: string | null;
  completed_at: string | null;
  related_type: string | null;
  related_id: string | null;
  category_id: string | null;
  category: TaskCategory | null;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface PagedTasks {
  data: Task[];
  total: number;
  limit: number;
  offset: number;
  has_more: boolean;
}

// ---------------------------------------------------------------------------
// List tasks with filters and pagination
// ---------------------------------------------------------------------------

export async function listTasks(
  filters: TaskFilters = {}
): Promise<{
  data: Task[];
  total: number;
  error: string | null;
}> {
  const parsed = taskFiltersSchema.safeParse(filters);
  if (!parsed.success) {
    return { data: [], total: 0, error: parsed.error.message };
  }

  const {
    search,
    status,
    priority,
    assignee_id,
    related_type,
    related_id,
    limit,
    offset,
  } = parsed.data;

  const effectiveLimit = limit ?? 25;
  const effectiveOffset = offset ?? 0;
  const admin = createAdminClient();

  let query = admin
    .from("tasks")
    .select(
      `
      *,
      assignee:profiles!tasks_assignee_id_fkey(full_name),
      assigner:profiles!tasks_assigner_id_fkey(full_name),
      category:task_categories!tasks_category_id_fkey(id, name, color, sort_order)
    `,
      { count: "exact" }
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .range(effectiveOffset, effectiveOffset + effectiveLimit - 1);

  if (search) {
    query = query.ilike("title", `%${search}%`);
  }
  if (status) {
    query = query.eq("status", status);
  }
  if (priority) {
    query = query.eq("priority", priority);
  }
  if (assignee_id) {
    query = query.eq("assignee_id", assignee_id);
  }
  if (related_type) {
    query = query.eq("related_type", related_type);
  }
  if (related_id) {
    query = query.eq("related_id", related_id);
  }

  const { data, error, count } = await query;

  if (error) {
    return { data: [], total: 0, error: error.message };
  }

  const tasks: Task[] = (data ?? []).map((t: any) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    status: t.status,
    priority: t.priority,
    assignee_id: t.assignee_id,
    assignee_name: t.assignee?.full_name ?? null,
    assigner_id: t.assigner_id,
    assigner_name: t.assigner?.full_name ?? null,
    due_date: t.due_date,
    completed_at: t.completed_at,
    related_type: t.related_type,
    related_id: t.related_id,
    category_id: t.category_id,
    category: t.category
      ? {
          id: t.category.id,
          name: t.category.name,
          color: t.category.color,
          sort_order: t.category.sort_order,
          created_by: t.category.created_by,
          created_at: t.category.created_at,
          updated_at: t.category.updated_at,
          deleted_at: t.category.deleted_at,
        }
      : null,
    tags: Array.isArray(t.tags) ? t.tags : [],
    created_at: t.created_at,
    updated_at: t.updated_at,
  }));

  return { data: tasks, total: count ?? 0, error: null };
}

// ---------------------------------------------------------------------------
// Get tasks for a specific related entity (e.g. an enquiry)
// ---------------------------------------------------------------------------

export async function getTasksForRelated(
  relatedType: string,
  relatedId: string
): Promise<{
  data: Task[];
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("tasks")
    .select(
      `
      *,
      assignee:profiles!tasks_assignee_id_fkey(full_name),
      assigner:profiles!tasks_assigner_id_fkey(full_name),
      category:task_categories!tasks_category_id_fkey(id, name, color, sort_order)
    `
    )
    .eq("related_type", relatedType)
    .eq("related_id", relatedId)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }

  const tasks: Task[] = (data ?? []).map((t: any) => ({
    id: t.id,
    title: t.title,
    description: t.description,
    status: t.status,
    priority: t.priority,
    assignee_id: t.assignee_id,
    assignee_name: t.assignee?.full_name ?? null,
    assigner_id: t.assigner_id,
    assigner_name: t.assigner?.full_name ?? null,
    due_date: t.due_date,
    completed_at: t.completed_at,
    related_type: t.related_type,
    related_id: t.related_id,
    category_id: t.category_id,
    category: t.category
      ? {
          id: t.category.id,
          name: t.category.name,
          color: t.category.color,
          sort_order: t.category.sort_order,
          created_by: t.category.created_by,
          created_at: t.category.created_at,
          updated_at: t.category.updated_at,
          deleted_at: t.category.deleted_at,
        }
      : null,
    tags: Array.isArray(t.tags) ? t.tags : [],
    created_at: t.created_at,
    updated_at: t.updated_at,
  }));

  return { data: tasks, error: null };
}

// ---------------------------------------------------------------------------
// Create task
// ---------------------------------------------------------------------------

export async function createTask(
  input: CreateTaskInput,
  adminId: string,
  adminName: string
): Promise<{
  data: { id: string } | null;
  error: string | null;
}> {
  const parsed = createTaskSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.message };
  }

  const { title, description, priority, assignee_id, due_date, related_type, related_id, category_id, tags } = parsed.data;
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("tasks")
    .insert({
      title,
      description,
      priority,
      assignee_id,
      assigner_id: adminId,
      due_date: due_date ? new Date(due_date).toISOString() : null,
      related_type: related_type ?? null,
      related_id: related_id ?? null,
      category_id: category_id ?? null,
      tags,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  // Audit log
  await logAdminActivity(
    adminId,
    "task.create",
    "task",
    data.id,
    { title, priority, assignee_id, related_type, related_id }
  );

  revalidatePath("/staff-portal/tasks");
  revalidatePath("/staff-portal/enquiries");
  return { data: { id: data.id }, error: null };
}

// ---------------------------------------------------------------------------
// Update task
// ---------------------------------------------------------------------------

export async function updateTask(
  input: UpdateTaskInput,
  adminId: string,
  adminName: string
): Promise<{
  data: { id: string } | null;
  error: string | null;
}> {
  const parsed = updateTaskSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.message };
  }

  const { id, ...updates } = parsed.data;
  const admin = createAdminClient();

  const updatePayload: any = {
    ...updates,
    updated_at: new Date().toISOString(),
  };

  // Normalize due_date to ISO 8601 (browser sends datetime-local without seconds/timezone)
  if (updates.due_date) {
    updatePayload.due_date = new Date(updates.due_date).toISOString();
  }

  // Auto-set completed_at when status changes to done
  if (updates.status === "done") {
    updatePayload.completed_at = new Date().toISOString();
  } else if (updates.status !== undefined) {
    updatePayload.completed_at = null;
  }

  const { data, error } = await admin
    .from("tasks")
    .update(updatePayload)
    .eq("id", id)
    .is("deleted_at", null)
    .select("id")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  // Audit log
  await logAdminActivity(
    adminId,
    "task.update",
    "task",
    id,
    { changes: updates }
  );

  revalidatePath("/staff-portal/tasks");
  revalidatePath("/staff-portal/enquiries");
  return { data: { id: data.id }, error: null };
}

// ---------------------------------------------------------------------------
// Complete / reopen task (convenience wrapper)
// ---------------------------------------------------------------------------

export async function completeTask(
  id: string,
  adminId: string,
  adminName: string,
  completed: boolean = true
): Promise<{
  success: boolean;
  error: string | null;
}> {
  const admin = createAdminClient();

  const updatePayload: any = {
    updated_at: new Date().toISOString(),
  };

  if (completed) {
    updatePayload.status = "done";
    updatePayload.completed_at = new Date().toISOString();
  } else {
    updatePayload.status = "todo";
    updatePayload.completed_at = null;
  }

  const { error } = await admin
    .from("tasks")
    .update(updatePayload)
    .eq("id", id)
    .is("deleted_at", null);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminActivity(
    adminId,
    completed ? "task.complete" : "task.reopen",
    "task",
    id,
    { completed }
  );

  revalidatePath("/staff-portal/tasks");
  revalidatePath("/staff-portal/enquiries");
  return { success: true, error: null };
}

// ---------------------------------------------------------------------------
// Soft delete task
// ---------------------------------------------------------------------------

export async function deleteTask(
  id: string,
  adminId: string,
  adminName: string
): Promise<{
  success: boolean;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { error } = await admin
    .from("tasks")
    .update({
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminActivity(adminId, "task.delete", "task", id, {});

  revalidatePath("/staff-portal/tasks");
  revalidatePath("/staff-portal/enquiries");
  return { success: true, error: null };
}

// ---------------------------------------------------------------------------
// Get staff for assignment dropdown
// ---------------------------------------------------------------------------

export async function getStaffForTaskAssignment(): Promise<{
  data: Array<{ id: string; full_name: string; email: string }>;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data: roles, error: rolesError } = await admin
    .from("user_roles")
    .select("id")
    .in("slug", ["platform_admin", "moderator", "staff"]);

  if (rolesError) {
    return { data: [], error: rolesError.message };
  }

  const roleIds = (roles ?? []).map((r) => r.id);
  if (roleIds.length === 0) {
    return { data: [], error: null };
  }

  const { data: profileRoles, error: purError } = await admin
    .from("profile_user_roles")
    .select("profile_id")
    .in("role_id", roleIds);

  if (purError) {
    return { data: [], error: purError.message };
  }

  const profileIds = (profileRoles ?? []).map((r) => r.profile_id);
  if (profileIds.length === 0) {
    return { data: [], error: null };
  }

  const { data, error } = await admin
    .from("profiles")
    .select("id, full_name, email")
    .in("id", profileIds)
    .order("full_name");

  if (error) {
    return { data: [], error: error.message };
  }

  return { data: data ?? [], error: null };
}

// ---------------------------------------------------------------------------
// Task stats for dashboard
// ---------------------------------------------------------------------------

export async function getTaskStats(): Promise<{
  data: {
    total: number;
    todo: number;
    in_progress: number;
    blocked: number;
    done: number;
    overdue: number;
  } | null;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("tasks")
    .select("status, due_date")
    .is("deleted_at", null);

  if (error) {
    return { data: null, error: error.message };
  }

  const now = new Date();
  const stats = (data ?? []).reduce(
    (acc, t) => {
      acc.total++;
      if (t.status === "todo") acc.todo++;
      else if (t.status === "in_progress") acc.in_progress++;
      else if (t.status === "blocked") acc.blocked++;
      else if (t.status === "done") acc.done++;

      // Overdue: not done and due_date is in the past
      if (t.status !== "done" && t.due_date && new Date(t.due_date) < now) {
        acc.overdue++;
      }

      return acc;
    },
    { total: 0, todo: 0, in_progress: 0, blocked: 0, done: 0, overdue: 0 }
  );

  return { data: stats, error: null };
}

// ---------------------------------------------------------------------------
// Task Category types
// ---------------------------------------------------------------------------

export interface TaskCategory {
  id: string;
  name: string;
  color: string;
  sort_order: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

// Extend Task type to include category
export interface TaskWithCategory extends Task {
  category: TaskCategory | null;
}

// ---------------------------------------------------------------------------
// Task Category validation schemas
// ---------------------------------------------------------------------------

const taskCategoryFiltersSchema = z.object({
  search: z.string().optional(),
  limit: z.number().int().positive().max(100).default(100).optional(),
  offset: z.number().int().nonnegative().default(0).optional(),
});

const createTaskCategorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required").max(100),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Valid hex color required").default("#6b7280"),
  sort_order: z.number().int().nonnegative().default(0),
});

const updateTaskCategorySchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(100).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Valid hex color required").optional(),
  sort_order: z.number().int().nonnegative().optional(),
});

// ---------------------------------------------------------------------------
// List task categories
// ---------------------------------------------------------------------------

export async function listTaskCategories(
  filters: { search?: string; limit?: number; offset?: number } = {}
): Promise<{
  data: TaskCategory[];
  total: number;
  error: string | null;
}> {
  const parsed = taskCategoryFiltersSchema.safeParse(filters);
  if (!parsed.success) {
    return { data: [], total: 0, error: parsed.error.message };
  }

  const { search, limit, offset } = parsed.data;
  const effectiveLimit = limit ?? 100;
  const effectiveOffset = offset ?? 0;
  const admin = createAdminClient();

  let query = admin
    .from("task_categories")
    .select("*", { count: "exact" })
    .is("deleted_at", null)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .range(effectiveOffset, effectiveOffset + effectiveLimit - 1);

  if (search) {
    query = query.ilike("name", `%${search}%`);
  }

  const { data, error, count } = await query;

  if (error) {
    return { data: [], total: 0, error: error.message };
  }

  const categories: TaskCategory[] = (data ?? []).map((c: any) => ({
    id: c.id,
    name: c.name,
    color: c.color,
    sort_order: c.sort_order,
    created_by: c.created_by,
    created_at: c.created_at,
    updated_at: c.updated_at,
    deleted_at: c.deleted_at,
  }));

  return { data: categories, total: count ?? 0, error: null };
}

// ---------------------------------------------------------------------------
// Create task category
// ---------------------------------------------------------------------------

export async function createTaskCategory(
  input: { name: string; color?: string; sort_order?: number },
  adminId: string,
  adminName: string
): Promise<{
  data: { id: string } | null;
  error: string | null;
}> {
  const parsed = createTaskCategorySchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.message };
  }

  const { name, color, sort_order } = parsed.data;
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("task_categories")
    .insert({
      name,
      color: color ?? "#6b7280",
      sort_order: sort_order ?? 0,
      created_by: adminId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  await logAdminActivity(
    adminId,
    "task_category.create",
    "task_category",
    data.id,
    { name, color }
  );

  revalidatePath("/staff-portal/tasks");
  return { data: { id: data.id }, error: null };
}

// ---------------------------------------------------------------------------
// Update task category
// ---------------------------------------------------------------------------

export async function updateTaskCategory(
  input: { id: string; name?: string; color?: string; sort_order?: number },
  adminId: string,
  adminName: string
): Promise<{
  data: { id: string } | null;
  error: string | null;
}> {
  const parsed = updateTaskCategorySchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.message };
  }

  const { id, ...updates } = parsed.data;
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("task_categories")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .is("deleted_at", null)
    .select("id")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  await logAdminActivity(
    adminId,
    "task_category.update",
    "task_category",
    id,
    { changes: updates }
  );

  revalidatePath("/staff-portal/tasks");
  return { data: { id: data.id }, error: null };
}

// ---------------------------------------------------------------------------
// Delete task category (soft delete)
// ---------------------------------------------------------------------------

export async function deleteTaskCategory(
  id: string,
  adminId: string,
  adminName: string
): Promise<{
  success: boolean;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { error } = await admin
    .from("task_categories")
    .update({
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminActivity(adminId, "task_category.delete", "task_category", id, {});

  revalidatePath("/staff-portal/tasks");
  return { success: true, error: null };
}

// ---------------------------------------------------------------------------
// Batch task actions (productivity: operate on many tasks at once)
// ---------------------------------------------------------------------------

const batchTaskIdsSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, "At least one task required"),
});

const batchUpdateTaskSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, "At least one task required"),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  assignee_id: z.string().uuid().nullable().optional(),
  category_id: z.string().uuid().nullable().optional(),
});

// Batch complete / reopen multiple tasks
export async function batchCompleteTasks(
  ids: string[],
  adminId: string,
  adminName: string,
  completed: boolean = true
): Promise<{
  success: boolean;
  updated: number;
  error: string | null;
}> {
  const parsed = batchTaskIdsSchema.safeParse({ ids });
  if (!parsed.success) {
    return { success: false, updated: 0, error: parsed.error.message };
  }

  const admin = createAdminClient();

  const updatePayload: any = {
    updated_at: new Date().toISOString(),
  };

  if (completed) {
    updatePayload.status = "done";
    updatePayload.completed_at = new Date().toISOString();
  } else {
    updatePayload.status = "todo";
    updatePayload.completed_at = null;
  }

  const { error } = await admin
    .from("tasks")
    .update(updatePayload)
    .in("id", parsed.data.ids)
    .is("deleted_at", null);

  if (error) {
    return { success: false, updated: 0, error: error.message };
  }

  await logAdminActivity(
    adminId,
    completed ? "task.batch_complete" : "task.batch_reopen",
    "task",
    "multiple",
    { count: parsed.data.ids.length, completed }
  );

  revalidatePath("/staff-portal/tasks");
  revalidatePath("/staff-portal/enquiries");
  return { success: true, updated: parsed.data.ids.length, error: null };
}

// Batch update multiple tasks (status, priority, assignee, category)
export async function batchUpdateTasks(
  input: { ids: string[]; status?: TaskStatus; priority?: TaskPriority; assignee_id?: string | null; category_id?: string | null },
  adminId: string,
  adminName: string
): Promise<{
  success: boolean;
  updated: number;
  error: string | null;
}> {
  const parsed = batchUpdateTaskSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, updated: 0, error: parsed.error.message };
  }

  const { ids, ...updates } = parsed.data;
  const admin = createAdminClient();

  const updatePayload: any = {
    ...updates,
    updated_at: new Date().toISOString(),
  };

  // Auto-set completed_at when status changes to done
  if (updates.status === "done") {
    updatePayload.completed_at = new Date().toISOString();
  } else if (updates.status !== undefined) {
    updatePayload.completed_at = null;
  }

  const { error } = await admin
    .from("tasks")
    .update(updatePayload)
    .in("id", ids)
    .is("deleted_at", null);

  if (error) {
    return { success: false, updated: 0, error: error.message };
  }

  await logAdminActivity(
    adminId,
    "task.batch_update",
    "task",
    "multiple",
    { count: ids.length, changes: updates }
  );

  revalidatePath("/staff-portal/tasks");
  revalidatePath("/staff-portal/enquiries");
  return { success: true, updated: ids.length, error: null };
}

// Batch soft delete multiple tasks
export async function batchDeleteTasks(
  ids: string[],
  adminId: string,
  adminName: string
): Promise<{
  success: boolean;
  deleted: number;
  error: string | null;
}> {
  const parsed = batchTaskIdsSchema.safeParse({ ids });
  if (!parsed.success) {
    return { success: false, deleted: 0, error: parsed.error.message };
  }

  const admin = createAdminClient();

  const { error } = await admin
    .from("tasks")
    .update({
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .in("id", parsed.data.ids)
    .is("deleted_at", null);

  if (error) {
    return { success: false, deleted: 0, error: error.message };
  }

  await logAdminActivity(adminId, "task.batch_delete", "task", "multiple", {
    count: parsed.data.ids.length,
  });

  revalidatePath("/staff-portal/tasks");
  revalidatePath("/staff-portal/enquiries");
  return { success: true, deleted: parsed.data.ids.length, error: null };
}

// ---------------------------------------------------------------------------
// Task Template types
// ---------------------------------------------------------------------------

export interface TaskTemplate {
  id: string;
  name: string;
  description: string | null;
  title_template: string;
  priority: TaskPriority;
  category_id: string | null;
  tags: string[];
  sort_order: number;
  is_default: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

// ---------------------------------------------------------------------------
// Task Template validation schemas
// ---------------------------------------------------------------------------

const taskTemplateFiltersSchema = z.object({
  search: z.string().optional(),
  limit: z.number().int().positive().max(100).default(100).optional(),
  offset: z.number().int().nonnegative().default(0).optional(),
});

const createTaskTemplateSchema = z.object({
  name: z.string().trim().min(1, "Template name is required").max(100),
  description: z.string().trim().optional(),
  title_template: z.string().trim().min(1, "Title template is required").max(200),
  priority: taskPrioritySchema.default("normal"),
  category_id: z.string().uuid().optional().nullable(),
  tags: z.array(z.string()).default([]),
  sort_order: z.number().int().nonnegative().default(0),
});

const updateTaskTemplateSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(100).optional(),
  description: z.string().trim().optional(),
  title_template: z.string().trim().min(1).max(200).optional(),
  priority: taskPrioritySchema.optional(),
  category_id: z.string().uuid().nullable().optional(),
  tags: z.array(z.string()).optional(),
  sort_order: z.number().int().nonnegative().optional(),
});

const useTaskTemplateSchema = z.object({
  template_id: z.string().uuid(),
  overrides: z.object({
    title: z.string().trim().min(1).max(200).optional(),
    description: z.string().trim().optional(),
    priority: taskPrioritySchema.optional(),
    assignee_id: z.string().uuid().nullable().optional(),
    category_id: z.string().uuid().nullable().optional(),
    tags: z.array(z.string()).optional(),
    due_date: z.string().optional().nullable(),
    related_type: z.string().optional(),
    related_id: z.string().uuid().optional().nullable(),
  }).optional(),
});

// ---------------------------------------------------------------------------
// List task templates
// ---------------------------------------------------------------------------

export async function listTaskTemplates(
  filters: { search?: string; limit?: number; offset?: number } = {}
): Promise<{
  data: TaskTemplate[];
  total: number;
  error: string | null;
}> {
  const parsed = taskTemplateFiltersSchema.safeParse(filters);
  if (!parsed.success) {
    return { data: [], total: 0, error: parsed.error.message };
  }

  const { search, limit, offset } = parsed.data;
  const effectiveLimit = limit ?? 100;
  const effectiveOffset = offset ?? 0;
  const admin = createAdminClient();

  let query = admin
    .from("task_templates")
    .select("*", { count: "exact" })
    .is("deleted_at", null)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .range(effectiveOffset, effectiveOffset + effectiveLimit - 1);

  if (search) {
    query = query.ilike("name", `%${search}%`);
  }

  const { data, error, count } = await query;

  if (error) {
    return { data: [], total: 0, error: error.message };
  }

  const templates: TaskTemplate[] = (data ?? []).map((t: any) => ({
    id: t.id,
    name: t.name,
    description: t.description,
    title_template: t.title_template,
    priority: t.priority,
    category_id: t.category_id,
    tags: Array.isArray(t.tags) ? t.tags : [],
    sort_order: t.sort_order,
    is_default: t.is_default,
    created_by: t.created_by,
    created_at: t.created_at,
    updated_at: t.updated_at,
    deleted_at: t.deleted_at,
  }));

  return { data: templates, total: count ?? 0, error: null };
}

// ---------------------------------------------------------------------------
// Create task template
// ---------------------------------------------------------------------------

export async function createTaskTemplate(
  input: { name: string; description?: string; title_template: string; priority?: TaskPriority; category_id?: string | null; tags?: string[]; sort_order?: number },
  adminId: string,
  adminName: string
): Promise<{
  data: { id: string } | null;
  error: string | null;
}> {
  const parsed = createTaskTemplateSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.message };
  }

  const { name, description, title_template, priority, category_id, tags, sort_order } = parsed.data;
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("task_templates")
    .insert({
      name,
      description: description ?? null,
      title_template,
      priority,
      category_id: category_id ?? null,
      tags,
      sort_order: sort_order ?? 0,
      created_by: adminId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  await logAdminActivity(
    adminId,
    "task_template.create",
    "task_template",
    data.id,
    { name, priority, tags }
  );

  revalidatePath("/staff-portal/tasks");
  return { data: { id: data.id }, error: null };
}

// ---------------------------------------------------------------------------
// Update task template
// ---------------------------------------------------------------------------

export async function updateTaskTemplate(
  input: { id: string; name?: string; description?: string; title_template?: string; priority?: TaskPriority; category_id?: string | null; tags?: string[]; sort_order?: number },
  adminId: string,
  adminName: string
): Promise<{
  data: { id: string } | null;
  error: string | null;
}> {
  const parsed = updateTaskTemplateSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.message };
  }

  const { id, ...updates } = parsed.data;
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("task_templates")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .is("deleted_at", null)
    .select("id")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  await logAdminActivity(
    adminId,
    "task_template.update",
    "task_template",
    id,
    { changes: updates }
  );

  revalidatePath("/staff-portal/tasks");
  return { data: { id: data.id }, error: null };
}

// ---------------------------------------------------------------------------
// Delete task template (soft delete)
// ---------------------------------------------------------------------------

export async function deleteTaskTemplate(
  id: string,
  adminId: string,
  adminName: string
): Promise<{
  success: boolean;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { error } = await admin
    .from("task_templates")
    .update({
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminActivity(adminId, "task_template.delete", "task_template", id, {});

  revalidatePath("/staff-portal/tasks");
  return { success: true, error: null };
}

// ---------------------------------------------------------------------------
// Create a task from a template
// ---------------------------------------------------------------------------

export async function createTaskFromTemplate(
  templateId: string,
  overrides: {
    title?: string;
    description?: string;
    priority?: TaskPriority;
    assignee_id?: string | null;
    category_id?: string | null;
    tags?: string[];
    due_date?: string | null;
    related_type?: string;
    related_id?: string | null;
  },
  adminId: string,
  adminName: string
): Promise<{
  data: { id: string } | null;
  error: string | null;
}> {
  const parsed = useTaskTemplateSchema.safeParse({ template_id: templateId, overrides });
  if (!parsed.success) {
    return { data: null, error: parsed.error.message };
  }

  const { template_id, overrides: ov } = parsed.data;
  const admin = createAdminClient();

  // Fetch the template
  const { data: template, error: templateError } = await admin
    .from("task_templates")
    .select("*")
    .eq("id", template_id)
    .is("deleted_at", null)
    .single();

  if (templateError || !template) {
    return { data: null, error: templateError?.message || "Template not found" };
  }

  // Resolve title with overrides
  const finalTitle = ov?.title?.trim() || template.title_template || "Task";

  const { data, error } = await admin
    .from("tasks")
    .insert({
      title: finalTitle,
      description: ov?.description ?? template.description ?? null,
      priority: ov?.priority ?? template.priority,
      assignee_id: ov?.assignee_id ?? null,
      category_id: ov?.category_id ?? template.category_id ?? null,
      due_date: ov?.due_date ? new Date(ov.due_date).toISOString() : null,
      related_type: ov?.related_type ?? null,
      related_id: ov?.related_id ?? null,
      tags: ov?.tags ?? (Array.isArray(template.tags) ? template.tags : []),
      assigner_id: adminId,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  await logAdminActivity(
    adminId,
    "task.create_from_template",
    "task",
    data.id,
    { template_id, title: finalTitle }
  );

  revalidatePath("/staff-portal/tasks");
  revalidatePath("/staff-portal/enquiries");
  return { data: { id: data.id }, error: null };
}

