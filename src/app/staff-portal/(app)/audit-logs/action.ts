"use server";

import { createAdminClient } from "@/lib/supabase/client";
import { z } from "zod";

// ---------------------------------------------------------------------------
// Validation schemas
// ---------------------------------------------------------------------------

const auditFiltersSchema = z.object({
  search: z.string().optional(),
  admin_id: z.string().uuid().optional(),
  action: z.string().optional(),
  target_type: z.string().optional(),
  start_date: z.string().datetime().optional(),
  end_date: z.string().datetime().optional(),
  limit: z.number().int().positive().max(100).default(25),
  offset: z.number().int().nonnegative().default(0),
});

const adminActivityFiltersSchema = z.object({
  search: z.string().optional(),
  admin_id: z.string().uuid().optional(),
  action: z.string().optional(),
  target_type: z.string().optional(),
  limit: z.number().int().positive().max(100).default(25),
  offset: z.number().int().nonnegative().default(0),
});

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type AuditFilters = z.infer<typeof auditFiltersSchema>;
export type AdminActivityFilters = z.infer<typeof adminActivityFiltersSchema>;

export interface AuditLog {
  id: string;
  actor_id: string | null;
  actor_name: string | null;
  actor_email: string | null;
  action: string;
  resource_type: string;
  resource_id: string | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  created_at: string;
}

export interface AdminActivityLog {
  id: string;
  admin_id: string;
  admin_name: string | null;
  admin_email: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  metadata: Record<string, unknown>;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

export interface PagedLogs<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
  has_more: boolean;
}

// ---------------------------------------------------------------------------
// List audit logs (security-sensitive operations)
// ---------------------------------------------------------------------------

export async function listAuditLogs(
  filters: AuditFilters = {}
): Promise<{
  data: AuditLog[];
  total: number;
  error: string | null;
}> {
  const parsed = auditFiltersSchema.safeParse(filters);
  if (!parsed.success) {
    return { data: [], total: 0, error: parsed.error.message };
  }

  const { search, admin_id, action, target_type, start_date, end_date, limit, offset } = parsed.data;
  const admin = createAdminClient();

  let query = admin
    .from("audit_logs")
    .select(
      `
      *,
      actor:profiles!audit_logs_actor_id_fkey(full_name, email)
    `,
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (search) {
    query = query.or(
      `action.ilike.%${search}%,resource_type.ilike.%${search}%,resource_id.ilike.%${search}%`
    );
  }
  if (admin_id) {
    query = query.eq("actor_id", admin_id);
  }
  if (action) {
    query = query.ilike("action", `%${action}%`);
  }
  if (target_type) {
    query = query.eq("resource_type", target_type);
  }
  if (start_date) {
    query = query.gte("created_at", start_date);
  }
  if (end_date) {
    query = query.lte("created_at", end_date);
  }

  const { data, error, count } = await query;

  if (error) {
    return { data: [], total: 0, error: error.message };
  }

  const logs: AuditLog[] = (data ?? []).map((l: any) => ({
    ...l,
    actor_name: l.actor?.full_name ?? null,
    actor_email: l.actor?.email ?? null,
  }));

  return { data: logs, total: count ?? 0, error: null };
}

// ---------------------------------------------------------------------------
// List admin activity logs (general admin actions)
// ---------------------------------------------------------------------------

export async function listAdminActivityLogs(
  filters: AdminActivityFilters = {}
): Promise<{
  data: AdminActivityLog[];
  total: number;
  error: string | null;
}> {
  const parsed = adminActivityFiltersSchema.safeParse(filters);
  if (!parsed.success) {
    return { data: [], total: 0, error: parsed.error.message };
  }

  const { search, admin_id, action, target_type, limit, offset } = parsed.data;
  const admin = createAdminClient();

  let query = admin
    .from("admin_activity_logs")
    .select(
      `
      *,
      admin:profiles!admin_activity_logs_admin_id_fkey(full_name, email)
    `,
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (search) {
    query = query.or(
      `action.ilike.%${search}%,target_type.ilike.%${search}%,target_id.ilike.%${search}%`
    );
  }
  if (admin_id) {
    query = query.eq("admin_id", admin_id);
  }
  if (action) {
    query = query.ilike("action", `%${action}%`);
  }
  if (target_type) {
    query = query.eq("target_type", target_type);
  }

  const { data, error, count } = await query;

  if (error) {
    return { data: [], total: 0, error: error.message };
  }

  const logs: AdminActivityLog[] = (data ?? []).map((l: any) => ({
    ...l,
    admin_name: l.admin?.full_name ?? null,
    admin_email: l.admin?.email ?? null,
  }));

  return { data: logs, total: count ?? 0, error: null };
}

// ---------------------------------------------------------------------------
// Get unique actions for filter dropdowns
// ---------------------------------------------------------------------------

export async function getAuditLogActions(): Promise<{
  data: string[];
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("audit_logs")
    .select("action")
    .order("action");

  if (error) {
    return { data: [], error: error.message };
  }

  const uniqueActions = [...new Set((data ?? []).map((d: any) => d.action))];
  return { data: uniqueActions.sort(), error: null };
}

export async function getAdminActivityActions(): Promise<{
  data: string[];
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("admin_activity_logs")
    .select("action")
    .order("action");

  if (error) {
    return { data: [], error: error.message };
  }

  const uniqueActions = [...new Set((data ?? []).map((d: any) => d.action))];
  return { data: uniqueActions.sort(), error: null };
}

export async function getAuditLogResourceTypes(): Promise<{
  data: string[];
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("audit_logs")
    .select("resource_type")
    .order("resource_type");

  if (error) {
    return { data: [], error: error.message };
  }

  const uniqueTypes = [...new Set((data ?? []).map((d: any) => d.resource_type))];
  return { data: uniqueTypes.sort(), error: null };
}

export async function getAdminActivityTargetTypes(): Promise<{
  data: string[];
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("admin_activity_logs")
    .select("target_type")
    .order("target_type");

  if (error) {
    return { data: [], error: error.message };
  }

  const uniqueTypes = [...new Set((data ?? []).map((d: any) => d.target_type))];
  return { data: uniqueTypes.sort(), error: null };
}

// ---------------------------------------------------------------------------
// Get admins for filter dropdown
// ---------------------------------------------------------------------------

export async function getAdminsForFilter(): Promise<{
  data: Array<{ id: string; full_name: string; email: string }>;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("profiles")
    .select("id, full_name, email")
    .in("id", (
      admin
        .from("profile_user_roles")
        .select("profile_id")
        .in("role_id", (
          admin.from("user_roles").select("id").in("slug", ["platform_admin", "moderator", "staff"])
        ))
    ))
    .order("full_name");

  if (error) {
    return { data: [], error: error.message };
  }

  return { data: data ?? [], error: null };
}

// ---------------------------------------------------------------------------
// Log admin activity (call from other server actions)
// ---------------------------------------------------------------------------

export async function logAdminActivity(
  adminId: string,
  action: string,
  targetType: string,
  targetId: string | null,
  metadata: Record<string, unknown> = {},
  ipAddress?: string,
  userAgent?: string
): Promise<void> {
  const admin = createAdminClient();

  await admin.from("admin_activity_logs").insert({
    admin_id: adminId,
    action,
    target_type: targetType,
    target_id: targetId,
    metadata,
    ip_address: ipAddress ?? null,
    user_agent: userAgent ?? null,
  });
}

// ---------------------------------------------------------------------------
// Log audit event (for sensitive operations)
// ---------------------------------------------------------------------------

export async function logAuditEvent(
  actorId: string | null,
  action: string,
  resourceType: string,
  resourceId: string | null,
  oldValues: Record<string, unknown> | null,
  newValues: Record<string, unknown> | null
): Promise<void> {
  const admin = createAdminClient();

  await admin.from("audit_logs").insert({
    actor_id: actorId,
    action,
    resource_type: resourceType,
    resource_id: resourceId,
    old_values: oldValues,
    new_values: newValues,
  });
}