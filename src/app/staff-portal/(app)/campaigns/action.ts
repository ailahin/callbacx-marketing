"use server";

import { createAdminClient } from "@/lib/supabase/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// ---------------------------------------------------------------------------
// Validation schemas
// ---------------------------------------------------------------------------

const campaignStatusSchema = z.enum([
  "draft",
  "pending_approval",
  "published",
  "active",
  "paused",
  "completed",
  "cancelled",
  "archived",
]);

const compensationModelSchema = z.enum([
  "negotiable",
  "fixed_fee",
  "performance_based",
  "revenue_share",
  "product_only",
  "hybrid",
]);

const campaignVisibilitySchema = z.enum(["public", "private", "invite_only"]);

const campaignFiltersSchema = z.object({
  search: z.string().optional(),
  status: campaignStatusSchema.optional(),
  brand_id: z.string().uuid().optional(),
  category_id: z.string().uuid().optional(),
  limit: z.number().int().positive().max(100).default(25),
  offset: z.number().int().nonnegative().default(0),
});

const createCampaignSchema = z.object({
  brand_id: z.string().uuid("Valid brand ID required").optional(),
  title: z.string().trim().min(1, "Title is required").max(200),
  description: z.string().trim().optional(),
  brief: z.string().trim().optional(),
  category_id: z.string().uuid().optional(),
  status: campaignStatusSchema.default("draft"),
  objective: z.string().trim().optional(),
  target_audience: z.record(z.unknown()).default({}),
  budget_total: z.number().nonnegative().default(0),
  budget_currency: z.string().length(3).default("USD"),
  compensation_model: compensationModelSchema.default("negotiable"),
  payment_terms: z.string().trim().optional(),
  start_date: z.string().datetime().optional().nullable(),
  end_date: z.string().datetime().optional().nullable(),
  application_deadline: z.string().datetime().optional().nullable(),
  location_requirements: z.record(z.unknown()).default({}),
  platform_requirements: z.array(z.string()).default([]),
  visibility: campaignVisibilitySchema.default("public"),
  approval_required: z.boolean().default(true),
  
  // Modern CRM fields
  tags: z.array(z.string()).default([]),
  internal_notes: z.string().trim().optional(),
  manager_id: z.string().uuid().optional(), // assigned staff member
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  source: z.enum(["inbound", "outbound", "referral", "renewal", "upsell"]).optional(),
  expected_revenue: z.number().nonnegative().optional(),
  probability: z.number().min(0).max(100).default(50), // % chance of closing
  next_action_date: z.string().datetime().optional().nullable(),
  next_action_notes: z.string().trim().optional(),
});

const updateCampaignSchema = createCampaignSchema.partial().extend({
  id: z.string().uuid(),
});

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type CampaignFilters = z.infer<typeof campaignFiltersSchema>;
export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
export type UpdateCampaignInput = z.infer<typeof updateCampaignSchema>;

export interface AdminCampaign {
  id: string;
  title: string;
  status: string;
  budget_total: number;
  budget_currency: string;
  brand_id: string;
  brand_name: string | null;
  creator_count: number;
  application_count: number;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface PagedCampaigns {
  data: AdminCampaign[];
  total: number;
  limit: number;
  offset: number;
  has_more: boolean;
}

// ---------------------------------------------------------------------------
// List campaigns with filters and pagination
// ---------------------------------------------------------------------------

export async function listCampaigns(filters: CampaignFilters = {}): Promise<{
  data: AdminCampaign[];
  total: number;
  error: string | null;
}> {
  const parsed = campaignFiltersSchema.safeParse(filters);
  if (!parsed.success) {
    return { data: [], total: 0, error: parsed.error.message };
  }

  const { search, status, brand_id, category_id, limit, offset } = parsed.data;
  const admin = createAdminClient();

  let query = admin
    .from("campaigns")
    .select(
      `
      id,
      title,
      status,
      budget_total,
      budget_currency,
      brand_id,
      brand:brands!campaigns_brand_id_fkey(name),
      category:campaign_categories!campaigns_category_id_fkey(name),
      start_date,
      end_date,
      created_at,
      updated_at,
      creator_count:collaborations(count),
      application_count:campaign_applications(count)
    `,
      { count: "exact" }
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (search) {
    query = query.ilike("title", `%${search}%`);
  }
  if (status) {
    query = query.eq("status", status);
  }
  if (brand_id) {
    query = query.eq("brand_id", brand_id);
  }
  if (category_id) {
    query = query.eq("category_id", category_id);
  }

  const { data, error, count } = await query;

  if (error) {
    return { data: [], total: 0, error: error.message };
  }

  const campaigns: AdminCampaign[] = (data ?? []).map((c: any) => ({
    id: c.id,
    title: c.title,
    status: c.status,
    budget_total: Number(c.budget_total ?? 0),
    budget_currency: c.budget_currency,
    brand_id: c.brand_id,
    brand_name: c.brand?.name ?? null,
    creator_count: c.creator_count?.[0]?.count ?? 0,
    application_count: c.application_count?.[0]?.count ?? 0,
    start_date: c.start_date,
    end_date: c.end_date,
    created_at: c.created_at,
    updated_at: c.updated_at,
  }));

  return { data: campaigns, total: count ?? 0, error: null };
}

// ---------------------------------------------------------------------------
// Get single campaign by ID
// ---------------------------------------------------------------------------

export async function getCampaign(id: string): Promise<{
  data: any | null;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("campaigns")
    .select(
      `
      *,
      brand:brands!campaigns_brand_id_fkey(id, name, legal_name, trade_name, website_url, verification_status),
      category:campaign_categories!campaigns_category_id_fkey(id, name, slug),
      niches:campaign_campaign_niches(campaign_niche:campaign_niches(id, name, slug)),
      requirements:campaign_requirements(*),
      deliverables:campaign_deliverables(*),
      budget_allocations:campaign_budget_allocations(*),
      media:campaign_media(*)
    `
    )
    .eq("id", id)
    .is("deleted_at", null)
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  return { data, error: null };
}

// ---------------------------------------------------------------------------
// Create campaign
// ---------------------------------------------------------------------------

export async function createCampaign(input: CreateCampaignInput): Promise<{
  data: { id: string } | null;
  error: string | null;
}> {
  const parsed = createCampaignSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.message };
  }

  const admin = createAdminClient();

  const { data, error } = await admin
    .from("campaigns")
    .insert({
      ...parsed.data,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .select("id")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  revalidatePath("/staff-portal/campaigns");
  return { data: { id: data.id }, error: null };
}

// ---------------------------------------------------------------------------
// Update campaign
// ---------------------------------------------------------------------------

export async function updateCampaign(input: UpdateCampaignInput): Promise<{
  data: { id: string } | null;
  error: string | null;
}> {
  const parsed = updateCampaignSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.message };
  }

  const { id, ...updates } = parsed.data;
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("campaigns")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("id")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  revalidatePath("/staff-portal/campaigns");
  revalidatePath(`/staff-portal/campaigns/${id}`);
  return { data: { id: data.id }, error: null };
}

// ---------------------------------------------------------------------------
// Delete campaign (soft delete)
// ---------------------------------------------------------------------------

export async function deleteCampaign(id: string): Promise<{
  success: boolean;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { error } = await admin
    .from("campaigns")
    .update({
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/staff-portal/campaigns");
  return { success: true, error: null };
}

// ---------------------------------------------------------------------------
// Update campaign status (workflow)
// ---------------------------------------------------------------------------

export async function updateCampaignStatus(
  id: string,
  status: string,
  adminId: string
): Promise<{
  success: boolean;
  error: string | null;
}> {
  const validStatuses = [
    "draft",
    "pending_approval",
    "published",
    "active",
    "paused",
    "completed",
    "cancelled",
    "archived",
  ];

  if (!validStatuses.includes(status)) {
    return { success: false, error: "Invalid status" };
  }

  const admin = createAdminClient();

  const updates: any = {
    status,
    updated_at: new Date().toISOString(),
  };

  // Set approved_at and approved_by when transitioning to published/active
  if (status === "published" || status === "active") {
    updates.approved_at = new Date().toISOString();
    updates.approved_by = adminId;
  }

  const { error } = await admin
    .from("campaigns")
    .update(updates)
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/staff-portal/campaigns");
  revalidatePath(`/staff-portal/campaigns/${id}`);
  return { success: true, error: null };
}

// ---------------------------------------------------------------------------
// Get brands for dropdown
// ---------------------------------------------------------------------------

export async function getBrandsForSelect(): Promise<{
  data: Array<{ id: string; name: string }>;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("brands")
    .select("id, name")
    .eq("is_active", true)
    .order("name");

  if (error) {
    return { data: [], error: error.message };
  }

  return { data: data ?? [], error: null };
}

// ---------------------------------------------------------------------------
// Get categories for dropdown
// ---------------------------------------------------------------------------

export async function getCategoriesForSelect(): Promise<{
  data: Array<{ id: string; name: string }>;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("campaign_categories")
    .select("id, name")
    .order("name");

  if (error) {
    return { data: [], error: error.message };
  }

  return { data: data ?? [], error: null };
}

// ---------------------------------------------------------------------------
// Get campaign stats for dashboard
// ---------------------------------------------------------------------------

export async function getCampaignStats(): Promise<{
  data: {
    total: number;
    active: number;
    draft: number;
    completed: number;
    totalBudget: number;
  } | null;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("campaigns")
    .select("status, budget_total")
    .is("deleted_at", null);

  if (error) {
    return { data: null, error: error.message };
  }

  const stats = (data ?? []).reduce(
    (acc, c) => {
      acc.total++;
      if (c.status === "active") acc.active++;
      else if (c.status === "draft") acc.draft++;
      else if (c.status === "completed") acc.completed++;
      acc.totalBudget += Number(c.budget_total ?? 0);
      return acc;
    },
    { total: 0, active: 0, draft: 0, completed: 0, totalBudget: 0 }
  );

  return { data: stats, error: null };
}