"use server";

import { createAdminClient } from "@/lib/supabase/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// ---------------------------------------------------------------------------
// Validation schemas
// ---------------------------------------------------------------------------

const enquiryStatusSchema = z.enum([
  "new",
  "reviewing",
  "contacted",
  "qualified",
  "converted",
  "spam",
  "archived",
]);

const enquiryPrioritySchema = z.enum(["low", "normal", "high", "urgent"]);

const enquiryFiltersSchema = z.object({
  search: z.string().optional(),
  status: enquiryStatusSchema.optional(),
  priority: enquiryPrioritySchema.optional(),
  assigned_to: z.string().uuid().optional(),
  type: z.enum(["influencer", "brand"]).optional(),
  limit: z.number().int().positive().max(100).default(25),
  offset: z.number().int().nonnegative().default(0),
});

const updateEnquirySchema = z.object({
  id: z.string().uuid(),
  status: enquiryStatusSchema.optional(),
  priority: enquiryPrioritySchema.optional(),
  assigned_to: z.string().uuid().nullable().optional(),
  note: z.string().trim().optional(),
});

const noteSchema = z.object({
  id: z.string().uuid(),
  admin_id: z.string().uuid(),
  admin_name: z.string(),
  note: z.string(),
  created_at: z.string().datetime(),
});

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type EnquiryFilters = z.infer<typeof enquiryFiltersSchema>;
export type UpdateEnquiryInput = z.infer<typeof updateEnquirySchema>;
export type EnquiryStatus = z.infer<typeof enquiryStatusSchema>;
export type EnquiryPriority = z.infer<typeof enquiryPrioritySchema>;

export interface InfluencerEnquiry {
  id: string;
  name: string;
  email: string;
  country: string | null;
  platform: string;
  profile_link: string;
  other_links: string | null;
  niche: string;
  audience_size: string | null;
  about: string | null;
  status: EnquiryStatus;
  priority: EnquiryPriority;
  assigned_to: string | null;
  assigned_name: string | null;
  notes: Array<{
    id: string;
    admin_id: string;
    admin_name: string;
    note: string;
    created_at: string;
  }>;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface BrandEnquiry {
  id: string;
  company_name: string;
  contact_name: string;
  email: string;
  website: string | null;
  country: string | null;
  industry: string | null;
  monthly_budget: string | null;
  campaign_goals: string | null;
  how_did_you_hear: string | null;
  message: string | null;
  status: EnquiryStatus;
  priority: EnquiryPriority;
  assigned_to: string | null;
  assigned_name: string | null;
  notes: Array<{
    id: string;
    admin_id: string;
    admin_name: string;
    note: string;
    created_at: string;
  }>;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface PagedEnquiries<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
  has_more: boolean;
}

// ---------------------------------------------------------------------------
// List influencer enquiries
// ---------------------------------------------------------------------------

/**
 * Executes a ranged PostgREST query, retrying from offset 0 if the
 * requested range is not satisfiable (e.g. after filtering reduces total count
 * below the current page offset).
 */
async function rangedQuery<T>(
  query: any,
  offset: number,
  limit: number
): Promise<{ data: T[] | null; error: string | null; count: number | null }> {
  let result = await query;
  if (result.error && String(result.error?.message ?? "").includes("range not satisfiable")) {
    // Retry from the first page
    result = await query.range(0, limit - 1);
  }
  return {
    data: result.data ?? null,
    error: result.error?.message ?? null,
    count: result.count ?? null,
  };
}

export async function listInfluencerEnquiries(
  filters: EnquiryFilters = {}
): Promise<{
  data: InfluencerEnquiry[];
  total: number;
  error: string | null;
}> {
  const parsed = enquiryFiltersSchema.safeParse(filters);
  if (!parsed.success) {
    return { data: [], total: 0, error: parsed.error.message };
  }

  const { search, status, priority, assigned_to, limit, offset } = parsed.data;
  const admin = createAdminClient();

  let query = admin
    .from("influencer_enquiries")
    .select(
      `
      *,
      assigned:profiles!influencer_enquiries_assigned_to_fkey(full_name)
    `,
      { count: "exact" }
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (search) {
    query = query.or(
      `name.ilike.%${search}%,email.ilike.%${search}%,platform.ilike.%${search}%,niche.ilike.%${search}%`
    );
  }
  if (status) {
    query = query.eq("status", status);
  }
  if (priority) {
    query = query.eq("priority", priority);
  }
  if (assigned_to) {
    query = query.eq("assigned_to", assigned_to);
  }

  const { data, error, count } = await rangedQuery(query, offset, limit);

  if (error) {
    return { data: [], total: 0, error };
  }

  const enquiries: InfluencerEnquiry[] = (data ?? []).map((e: any) => ({
    ...e,
    assigned_name: e.assigned?.full_name ?? null,
    notes: Array.isArray(e.notes) ? e.notes : [],
  }));

  return { data: enquiries, total: count ?? 0, error: null };
}

// ---------------------------------------------------------------------------
// List brand enquiries
// ---------------------------------------------------------------------------

export async function listBrandEnquiries(
  filters: EnquiryFilters = {}
): Promise<{
  data: BrandEnquiry[];
  total: number;
  error: string | null;
}> {
  const parsed = enquiryFiltersSchema.safeParse(filters);
  if (!parsed.success) {
    return { data: [], total: 0, error: parsed.error.message };
  }

  const { search, status, priority, assigned_to, limit, offset } = parsed.data;
  const admin = createAdminClient();

  let query = admin
    .from("brand_enquiries")
    .select(
      `
      *,
      assigned:profiles!brand_enquiries_assigned_to_fkey(full_name)
    `,
      { count: "exact" }
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (search) {
    query = query.or(
      `company_name.ilike.%${search}%,contact_name.ilike.%${search}%,email.ilike.%${search}%,industry.ilike.%${search}%`
    );
  }
  if (status) {
    query = query.eq("status", status);
  }
  if (priority) {
    query = query.eq("priority", priority);
  }
  if (assigned_to) {
    query = query.eq("assigned_to", assigned_to);
  }

  const { data, error, count } = await rangedQuery(query, offset, limit);

  if (error) {
    return { data: [], total: 0, error };
  }

  const enquiries: BrandEnquiry[] = (data ?? []).map((e: any) => ({
    ...e,
    assigned_name: e.assigned?.full_name ?? null,
    notes: Array.isArray(e.notes) ? e.notes : [],
  }));

  return { data: enquiries, total: count ?? 0, error: null };
}

// ---------------------------------------------------------------------------
// Get single influencer enquiry
// ---------------------------------------------------------------------------

export async function getInfluencerEnquiry(id: string): Promise<{
  data: InfluencerEnquiry | null;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("influencer_enquiries")
    .select(
      `
      *,
      assigned:profiles!influencer_enquiries_assigned_to_fkey(full_name)
    `
    )
    .eq("id", id)
    .is("deleted_at", null)
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return {
    data: {
      ...data,
      assigned_name: data.assigned?.full_name ?? null,
      notes: Array.isArray(data.notes) ? data.notes : [],
    },
    error: null,
  };
}

// ---------------------------------------------------------------------------
// Get single brand enquiry
// ---------------------------------------------------------------------------

export async function getBrandEnquiry(id: string): Promise<{
  data: BrandEnquiry | null;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("brand_enquiries")
    .select(
      `
      *,
      assigned:profiles!brand_enquiries_assigned_to_fkey(full_name)
    `
    )
    .eq("id", id)
    .is("deleted_at", null)
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return {
    data: {
      ...data,
      assigned_name: data.assigned?.full_name ?? null,
      notes: Array.isArray(data.notes) ? data.notes : [],
    },
    error: null,
  };
}

// ---------------------------------------------------------------------------
// Update enquiry (status, priority, assignment, add note)
// ---------------------------------------------------------------------------

export async function updateInfluencerEnquiry(
  input: UpdateEnquiryInput,
  adminId: string,
  adminName: string
): Promise<{
  success: boolean;
  error: string | null;
}> {
  const parsed = updateEnquirySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.message };
  }

  const { id, status, priority, assigned_to, note } = parsed.data;
  const admin = createAdminClient();

  // Get current enquiry to append note
  const { data: current } = await admin
    .from("influencer_enquiries")
    .select("notes")
    .eq("id", id)
    .single();

  const updates: any = { updated_at: new Date().toISOString() };
  if (status) updates.status = status;
  if (priority) updates.priority = priority;
  if (assigned_to !== undefined) updates.assigned_to = assigned_to;

  // Append note if provided
  if (note) {
    const newNote = {
      id: crypto.randomUUID(),
      admin_id: adminId,
      admin_name: adminName,
      note,
      created_at: new Date().toISOString(),
    };
    const existingNotes = Array.isArray(current?.notes) ? current.notes : [];
    updates.notes = [...existingNotes, newNote];
  }

  const { error } = await admin
    .from("influencer_enquiries")
    .update(updates)
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/staff-portal/enquiries");
  return { success: true, error: null };
}

export async function updateBrandEnquiry(
  input: UpdateEnquiryInput,
  adminId: string,
  adminName: string
): Promise<{
  success: boolean;
  error: string | null;
}> {
  const parsed = updateEnquirySchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.message };
  }

  const { id, status, priority, assigned_to, note } = parsed.data;
  const admin = createAdminClient();

  // Get current enquiry to append note
  const { data: current } = await admin
    .from("brand_enquiries")
    .select("notes")
    .eq("id", id)
    .single();

  const updates: any = { updated_at: new Date().toISOString() };
  if (status) updates.status = status;
  if (priority) updates.priority = priority;
  if (assigned_to !== undefined) updates.assigned_to = assigned_to;

  // Append note if provided
  if (note) {
    const newNote = {
      id: crypto.randomUUID(),
      admin_id: adminId,
      admin_name: adminName,
      note,
      created_at: new Date().toISOString(),
    };
    const existingNotes = Array.isArray(current?.notes) ? current.notes : [];
    updates.notes = [...existingNotes, newNote];
  }

  const { error } = await admin
    .from("brand_enquiries")
    .update(updates)
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/staff-portal/enquiries");
  return { success: true, error: null };
}

// ---------------------------------------------------------------------------
// Get staff users for assignment dropdown
// ---------------------------------------------------------------------------

export async function getStaffForAssignment(): Promise<{
  data: Array<{ id: string; full_name: string; email: string }>;
  error: string | null;
}> {
  const admin = createAdminClient();

  // 1. Resolve role ids for staff-capable slugs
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

  // 2. Resolve profile_ids that hold those roles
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

  // 3. Fetch profiles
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
// Get enquiry stats
// ---------------------------------------------------------------------------

export async function getEnquiryStats(): Promise<{
  data: {
    influencer: {
      total: number;
      new: number;
      reviewing: number;
      qualified: number;
      converted: number;
    };
    brand: {
      total: number;
      new: number;
      reviewing: number;
      qualified: number;
      converted: number;
    };
  } | null;
  error: string | null;
}> {
  const admin = createAdminClient();

  const [infResult, brandResult] = await Promise.all([
    admin
      .from("influencer_enquiries")
      .select("status")
      .is("deleted_at", null),
    admin
      .from("brand_enquiries")
      .select("status")
      .is("deleted_at", null),
  ]);

  if (infResult.error || brandResult.error) {
    return { data: null, error: infResult.error?.message ?? brandResult.error?.message };
  }

  const infStats = (infResult.data ?? []).reduce(
    (acc, e) => {
      acc.total++;
      if (e.status === "new") acc.new++;
      else if (e.status === "reviewing") acc.reviewing++;
      else if (e.status === "qualified") acc.qualified++;
      else if (e.status === "converted") acc.converted++;
      return acc;
    },
    { total: 0, new: 0, reviewing: 0, qualified: 0, converted: 0 }
  );

  const brandStats = (brandResult.data ?? []).reduce(
    (acc, e) => {
      acc.total++;
      if (e.status === "new") acc.new++;
      else if (e.status === "reviewing") acc.reviewing++;
      else if (e.status === "qualified") acc.qualified++;
      else if (e.status === "converted") acc.converted++;
      return acc;
    },
    { total: 0, new: 0, reviewing: 0, qualified: 0, converted: 0 }
  );

  return { data: { influencer: infStats, brand: brandStats }, error: null };
}