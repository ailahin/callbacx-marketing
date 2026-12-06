"use server";

import { createAdminClient } from "@/lib/supabase/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { logAdminActivity } from "@/app/staff-portal/(app)/audit-logs/action";

// ---------------------------------------------------------------------------
// Validation schemas
// ---------------------------------------------------------------------------

const contactFiltersSchema = z.object({
  search: z.string().optional(),
  company: z.string().optional(),
  contact_type: z.enum(["brand", "influencer", "general"]).optional(),
  outreach_status: z.enum([
    "not_contacted",
    "contacted",
    "replied",
    "meeting_booked",
    "deal_closed",
    "not_interested",
  ]).optional(),
  tags: z.array(z.string()).optional(),
  limit: z.number().int().positive().max(100).default(25).optional(),
  offset: z.number().int().nonnegative().default(0).optional(),
});

const createContactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
  email: z.string().email("Valid email required").trim().toLowerCase(),
  phone: z.string().trim().optional().nullable(),
  contact_type: z.enum(["brand", "influencer", "general"]).default("general"),
  // Shared fields
  company: z.string().trim().optional().nullable(),
  job_title: z.string().trim().optional().nullable(),
  tags: z.array(z.string()).default([]),
  notes: z.string().trim().optional().nullable(),
  outreach_status: z.enum([
    "not_contacted",
    "contacted",
    "replied",
    "meeting_booked",
    "deal_closed",
    "not_interested",
  ]).default("not_contacted"),
  contact_frequency: z.enum(["daily", "weekly", "monthly"]).default("weekly"),
  // Brand-specific
  company_name: z.string().trim().optional().nullable(),
  decision_maker_name: z.string().trim().optional().nullable(),
  industry: z.string().trim().optional().nullable(),
  budget_range: z.string().trim().optional().nullable(),
  company_size: z.string().trim().optional().nullable(),
  website: z.string().trim().optional().nullable(),
  partnership_type: z.enum([
    "sponsorship",
    "affiliate",
    "product_seeding",
    "collaboration",
    "other",
  ]).optional().nullable(),
  // Influencer-specific
  platform: z.enum([
    "instagram",
    "tiktok",
    "youtube",
    "twitter",
    "linkedin",
    "facebook",
    "other",
  ]).optional().nullable(),
  follower_count: z.number().int().nonnegative().optional().nullable(),
  niche: z.string().trim().optional().nullable(),
  engagement_rate: z.string().trim().optional().nullable(),
  audience_demographics: z.string().trim().optional().nullable(),
  media_kit_url: z.string().trim().optional().nullable(),
});

const updateContactSchema = z.object({
  id: z.string().uuid(),
  name: z.string().trim().min(1).max(200).optional(),
  email: z.string().email("Valid email required").trim().toLowerCase().optional(),
  phone: z.string().trim().optional().nullable(),
  contact_type: z.enum(["brand", "influencer", "general"]).optional(),
  company: z.string().trim().optional().nullable(),
  job_title: z.string().trim().optional().nullable(),
  tags: z.array(z.string()).optional(),
  notes: z.string().trim().optional().nullable(),
  outreach_status: z.enum([
    "not_contacted",
    "contacted",
    "replied",
    "meeting_booked",
    "deal_closed",
    "not_interested",
  ]).optional(),
  contact_frequency: z.enum(["daily", "weekly", "monthly"]).optional(),
  company_name: z.string().trim().optional().nullable(),
  decision_maker_name: z.string().trim().optional().nullable(),
  industry: z.string().trim().optional().nullable(),
  budget_range: z.string().trim().optional().nullable(),
  company_size: z.string().trim().optional().nullable(),
  website: z.string().trim().optional().nullable(),
  partnership_type: z.enum([
    "sponsorship",
    "affiliate",
    "product_seeding",
    "collaboration",
    "other",
  ]).optional().nullable(),
  platform: z.enum([
    "instagram",
    "tiktok",
    "youtube",
    "twitter",
    "linkedin",
    "facebook",
    "other",
  ]).optional().nullable(),
  follower_count: z.number().int().nonnegative().optional().nullable(),
  niche: z.string().trim().optional().nullable(),
  engagement_rate: z.string().trim().optional().nullable(),
  audience_demographics: z.string().trim().optional().nullable(),
  media_kit_url: z.string().trim().optional().nullable(),
});

// Mark contact as contacted/emailed/called
const markContactContactedSchema = z.object({
  id: z.string().uuid(),
  outreach_status: z.enum([
    "not_contacted",
    "contacted",
    "replied",
    "meeting_booked",
    "deal_closed",
    "not_interested",
  ]),
  channel: z.enum(["email", "call", "meeting"]),
  summary: z.string().trim().optional().nullable(),
  next_follow_up_at: z.string().optional().nullable(),
});

// Interaction log
const createInteractionSchema = z.object({
  contact_id: z.string().uuid(),
  interaction_type: z.enum(["email", "call", "meeting", "note"]),
  subject: z.string().trim().optional().nullable(),
  summary: z.string().trim().optional().nullable(),
  outcome: z.enum(["positive", "neutral", "negative", "pending"]).optional(),
});

// Batch update outreach status
const batchUpdateOutreachSchema = z.object({
  ids: z.array(z.string().uuid()).min(1),
  outreach_status: z.enum([
    "not_contacted",
    "contacted",
    "replied",
    "meeting_booked",
    "deal_closed",
    "not_interested",
  ]),
});

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ContactFilters = z.infer<typeof contactFiltersSchema>;
export type CreateContactInput = z.infer<typeof createContactSchema>;
export type UpdateContactInput = z.infer<typeof updateContactSchema>;

export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  contact_type: string | null;
  // Shared
  company: string | null;
  job_title: string | null;
  tags: string[];
  notes: string | null;
  last_emailed_at: string | null;
  email_count: number;
  total_calls: number;
  outreach_status: string | null;
  last_contacted_at: string | null;
  next_follow_up_at: string | null;
  contact_frequency: string | null;
  // Brand-specific
  company_name: string | null;
  decision_maker_name: string | null;
  industry: string | null;
  budget_range: string | null;
  company_size: string | null;
  website: string | null;
  partnership_type: string | null;
  // Influencer-specific
  platform: string | null;
  follower_count: number | null;
  niche: string | null;
  engagement_rate: string | null;
  audience_demographics: string | null;
  media_kit_url: string | null;
  created_by: string | null;
  created_by_name: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface PagedContacts {
  data: Contact[];
  total: number;
  limit: number;
  offset: number;
  has_more: boolean;
}

export interface ContactInteraction {
  id: string;
  contact_id: string;
  interaction_type: string;
  subject: string | null;
  summary: string | null;
  outcome: string | null;
  contacted_by: string | null;
  contacted_by_name: string | null;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// List contacts with filters and pagination
// ---------------------------------------------------------------------------

export async function listContacts(
  filters: ContactFilters = {}
): Promise<{
  data: Contact[];
  total: number;
  error: string | null;
}> {
  const parsed = contactFiltersSchema.safeParse(filters);
  if (!parsed.success) {
    return { data: [], total: 0, error: parsed.error.message };
  }

  const { search, company, contact_type, outreach_status, tags, limit, offset } = parsed.data;
  const effectiveLimit = limit ?? 25;
  const effectiveOffset = offset ?? 0;
  const admin = createAdminClient();

  let query = admin
    .from("contacts")
    .select(
      `
      *,
      created_by_profile:profiles!contacts_created_by_fkey(full_name)
    `,
      { count: "exact" }
    )
    .is("deleted_at", null)
    .order("updated_at", { ascending: false })
    .range(effectiveOffset, effectiveOffset + effectiveLimit - 1);

  if (search) {
    query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%,company_name.ilike.%${search}%,company.ilike.%${search}%`);
  }
  if (company) {
    query = query.ilike("company_name", `%${company}%`).or(`company.ilike.%${company}%`);
  }
  if (contact_type) {
    query = query.eq("contact_type", contact_type);
  }
  if (outreach_status) {
    query = query.eq("outreach_status", outreach_status);
  }
  if (tags && tags.length > 0) {
    query = query.overlaps("tags", tags);
  }

  const { data, error, count } = await query;

  if (error) {
    return { data: [], total: 0, error: error.message };
  }

  const contacts: Contact[] = (data ?? []).map((c: any) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    contact_type: c.contact_type,
    company: c.company_name ?? c.company,
    job_title: c.job_title,
    tags: Array.isArray(c.tags) ? c.tags : [],
    notes: c.notes,
    last_emailed_at: c.last_emailed_at,
    email_count: c.email_count,
    total_calls: c.total_calls,
    outreach_status: c.outreach_status,
    last_contacted_at: c.last_contacted_at,
    next_follow_up_at: c.next_follow_up_at,
    contact_frequency: c.contact_frequency,
    company_name: c.company_name,
    decision_maker_name: c.decision_maker_name,
    industry: c.industry,
    budget_range: c.budget_range,
    company_size: c.company_size,
    website: c.website,
    partnership_type: c.partnership_type,
    platform: c.platform,
    follower_count: c.follower_count,
    niche: c.niche,
    engagement_rate: c.engagement_rate,
    audience_demographics: c.audience_demographics,
    media_kit_url: c.media_kit_url,
    created_by: c.created_by,
    created_by_name: c.created_by_profile?.full_name ?? null,
    created_at: c.created_at,
    updated_at: c.updated_at,
    deleted_at: c.deleted_at,
  }));

  return { data: contacts, total: count ?? 0, error: null };
}

// ---------------------------------------------------------------------------
// Get a single contact by id
// ---------------------------------------------------------------------------

export async function getContact(
  id: string
): Promise<{
  data: Contact | null;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("contacts")
    .select(
      `
      *,
      created_by_profile:profiles!contacts_created_by_fkey(full_name)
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
      id: data.id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      contact_type: data.contact_type,
      company: data.company_name ?? data.company,
      job_title: data.job_title,
      tags: Array.isArray(data.tags) ? data.tags : [],
      notes: data.notes,
      last_emailed_at: data.last_emailed_at,
      email_count: data.email_count,
      total_calls: data.total_calls,
      outreach_status: data.outreach_status,
      last_contacted_at: data.last_contacted_at,
      next_follow_up_at: data.next_follow_up_at,
      contact_frequency: data.contact_frequency,
      company_name: data.company_name,
      decision_maker_name: data.decision_maker_name,
      industry: data.industry,
      budget_range: data.budget_range,
      company_size: data.company_size,
      website: data.website,
      partnership_type: data.partnership_type,
      platform: data.platform,
      follower_count: data.follower_count,
      niche: data.niche,
      engagement_rate: data.engagement_rate,
      audience_demographics: data.audience_demographics,
      media_kit_url: data.media_kit_url,
      created_by: data.created_by,
      created_by_name: data.created_by_profile?.full_name ?? null,
      created_at: data.created_at,
      updated_at: data.updated_at,
      deleted_at: data.deleted_at,
    },
    error: null,
  };
}

// ---------------------------------------------------------------------------
// Create contact
// ---------------------------------------------------------------------------

export async function createContact(
  input: CreateContactInput,
  adminId: string,
  adminName: string
): Promise<{
  data: { id: string } | null;
  error: string | null;
}> {
  const parsed = createContactSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.message };
  }

  const {
    name, email, phone, contact_type, company, job_title, tags, notes,
    outreach_status, contact_frequency,
    company_name, decision_maker_name, industry, budget_range, company_size, website, partnership_type,
    platform, follower_count, niche, engagement_rate, audience_demographics, media_kit_url,
  } = parsed.data;
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("contacts")
    .insert({
      name,
      email,
      phone: phone ?? null,
      contact_type,
      company_name: company_name ?? null,
      company: company ?? null,
      job_title: job_title ?? null,
      tags,
      notes: notes ?? null,
      outreach_status,
      contact_frequency,
      industry: industry ?? null,
      budget_range: budget_range ?? null,
      company_size: company_size ?? null,
      website: website ?? null,
      partnership_type: partnership_type ?? null,
      platform: platform ?? null,
      follower_count: follower_count ?? null,
      niche: niche ?? null,
      engagement_rate: engagement_rate ?? null,
      audience_demographics: audience_demographics ?? null,
      media_kit_url: media_kit_url ?? null,
      created_by: adminId,
      email_count: 0,
      total_calls: 0,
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
    "contact.create",
    "contact",
    data.id,
    { name, email, contact_type, company_name }
  );

  revalidatePath("/staff-portal/contacts");
  return { data: { id: data.id }, error: null };
}

// ---------------------------------------------------------------------------
// Update contact
// ---------------------------------------------------------------------------

export async function updateContact(
  input: UpdateContactInput,
  adminId: string,
  adminName: string
): Promise<{
  data: { id: string } | null;
  error: string | null;
}> {
  const parsed = updateContactSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.message };
  }

  const { id, ...updates } = parsed.data;
  const admin = createAdminClient();

  const updatePayload: any = {
    ...updates,
    updated_at: new Date().toISOString(),
  };

  // Normalize nullable fields: convert empty strings to null
  const nullableFields = [
    "phone", "company", "job_title", "notes", "company_name", "decision_maker_name",
    "industry", "budget_range", "company_size", "website", "partnership_type",
    "platform", "niche", "engagement_rate", "audience_demographics", "media_kit_url",
  ];
  nullableFields.forEach((field) => {
    if (updatePayload[field] === "") updatePayload[field] = null;
  });

  const { data, error } = await admin
    .from("contacts")
    .update(updatePayload)
    .eq("id", id)
    .is("deleted_at", null)
    .select("id")
    .single();

  if (error) {
    return { data: null, error: error.message };
  }

  await logAdminActivity(
    adminId,
    "contact.update",
    "contact",
    id,
    { changes: updates }
  );

  revalidatePath("/staff-portal/contacts");
  return { data: { id: data.id }, error: null };
}

// ---------------------------------------------------------------------------
// Mark contact as contacted + log interaction
// ---------------------------------------------------------------------------

export async function markContactContacted(
  input: { id: string; outreach_status: string; channel: string; summary?: string | null; next_follow_up_at?: string | null },
  adminId: string,
  adminName: string
): Promise<{
  success: boolean;
  error: string | null;
}> {
  const parsed = markContactContactedSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.message };
  }

  const { id, outreach_status, channel, summary, next_follow_up_at } = parsed.data;
  const admin = createAdminClient();

  // Update contact outreach status
  const updatePayload: any = {
    outreach_status,
    last_contacted_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (channel === "email") {
    updatePayload.email_count = admin.rpc ? 0 : 0; // placeholder, will increment below
    // We'll increment separately
  }
  if (channel === "call") {
    updatePayload.total_calls = admin.rpc ? 0 : 0;
  }

  const { error: updateError } = await admin
    .from("contacts")
    .update(updatePayload)
    .eq("id", id)
    .is("deleted_at", null);

  if (updateError) {
    return { success: false, error: updateError.message };
  }

  // Increment the appropriate counter
  if (channel === "email") {
    await admin.rpc("increment_contact_email_count", { contact_id: id });
  } else if (channel === "call") {
    await admin
      .from("contacts")
      .update({ total_calls: admin.rpc ? 0 : 0 })
      .eq("id", id);
    // Manual increment for calls
    const { data: contact } = await admin
      .from("contacts")
      .select("total_calls")
      .eq("id", id)
      .is("deleted_at", null)
      .single();
    if (contact) {
      await admin
        .from("contacts")
        .update({ total_calls: (contact.total_calls ?? 0) + 1 })
        .eq("id", id);
    }
  }

  if (next_follow_up_at) {
    await admin
      .from("contacts")
      .update({ next_follow_up_at })
      .eq("id", id);
  }

  // Log the interaction
  await admin
    .from("contact_interactions")
    .insert({
      contact_id: id,
      interaction_type: channel,
      subject: summary ?? null,
      summary: summary ?? null,
      outcome: "pending",
      contacted_by: adminId,
      contacted_by_name: adminName,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

  await logAdminActivity(
    adminId,
    "contact.contacted",
    "contact",
    id,
    { outreach_status, channel, summary }
  );

  revalidatePath("/staff-portal/contacts");
  return { success: true, error: null };
}

// ---------------------------------------------------------------------------
// Soft delete contact
// ---------------------------------------------------------------------------

export async function deleteContact(
  id: string,
  adminId: string,
  adminName: string
): Promise<{
  success: boolean;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { error } = await admin
    .from("contacts")
    .update({
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) {
    return { success: false, error: error.message };
  }

  await logAdminActivity(adminId, "contact.delete", "contact", id, {});

  revalidatePath("/staff-portal/contacts");
  return { success: true, error: null };
}

// ---------------------------------------------------------------------------
// Batch update outreach status
// ---------------------------------------------------------------------------

export async function batchUpdateOutreachStatus(
  input: { ids: string[]; outreach_status: string },
  adminId: string,
  adminName: string
): Promise<{
  success: boolean;
  updated: number;
  error: string | null;
}> {
  const parsed = batchUpdateOutreachSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, updated: 0, error: parsed.error.message };
  }

  const { ids, outreach_status } = parsed.data;
  const admin = createAdminClient();

  const { error } = await admin
    .from("contacts")
    .update({
      outreach_status,
      last_contacted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .in("id", ids)
    .is("deleted_at", null);

  if (error) {
    return { success: false, updated: 0, error: error.message };
  }

  await logAdminActivity(
    adminId,
    "contact.batch_outreach_update",
    "contact",
    "multiple",
    { count: ids.length, outreach_status }
  );

  revalidatePath("/staff-portal/contacts");
  return { success: true, updated: ids.length, error: null };
}

// ---------------------------------------------------------------------------
// Get contact interactions (interaction log)
// ---------------------------------------------------------------------------

export async function getContactInteractions(
  contactId: string
): Promise<{
  data: ContactInteraction[];
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("contact_interactions")
    .select("*")
    .eq("contact_id", contactId)
    .order("created_at", { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }

  return {
    data: (data ?? []).map((i: any) => ({
      id: i.id,
      contact_id: i.contact_id,
      interaction_type: i.interaction_type,
      subject: i.subject,
      summary: i.summary,
      outcome: i.outcome,
      contacted_by: i.contacted_by,
      contacted_by_name: i.contacted_by_name,
      created_at: i.created_at,
      updated_at: i.updated_at,
    })),
    error: null,
  };
}

// ---------------------------------------------------------------------------
// Create contact interaction
// ---------------------------------------------------------------------------

export async function createContactInteraction(
  input: { contact_id: string; interaction_type: string; subject?: string | null; summary?: string | null; outcome?: string | null },
  adminId: string,
  adminName: string
): Promise<{
  data: { id: string } | null;
  error: string | null;
}> {
  const parsed = createInteractionSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.message };
  }

  const { contact_id, interaction_type, subject, summary, outcome } = parsed.data;
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("contact_interactions")
    .insert({
      contact_id,
      interaction_type,
      subject: subject ?? null,
      summary: summary ?? null,
      outcome: outcome ?? null,
      contacted_by: adminId,
      contacted_by_name: adminName,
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
    "contact_interaction.create",
    "contact_interaction",
    data.id,
    { contact_id, interaction_type }
  );

  revalidatePath("/staff-portal/contacts");
  return { data: { id: data.id }, error: null };
}

// ---------------------------------------------------------------------------
// Get unique companies for filter dropdown
// ---------------------------------------------------------------------------

export async function getContactCompanies(): Promise<{
  data: Array<{ value: string; label: string }>;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("contacts")
    .select("company_name")
    .is("deleted_at", null)
    .not("company_name", "is", null)
    .order("company_name");

  if (error) {
    return { data: [], error: error.message };
  }

  const seen = new Set<string>();
  const companies = (data ?? [])
    .map((row) => row.company_name)
    .filter((c): c is string => !!c && !seen.has(c) && (seen.add(c), true))
    .map((c) => ({ value: c, label: c }));

  return { data: companies, error: null };
}

// ---------------------------------------------------------------------------
// Get contacts due for follow-up today
// ---------------------------------------------------------------------------

export async function getFollowUpDueContacts(): Promise<{
  data: Contact[];
  error: string | null;
}> {
  const admin = createAdminClient();
  const today = new Date().toISOString().split("T")[0];

  const { data, error } = await admin
    .from("contacts")
    .select(
      `
      *,
      created_by_profile:profiles!contacts_created_by_fkey(full_name)
    `
    )
    .is("deleted_at", null)
    .not("next_follow_up_at", "is", null)
    .lte("next_follow_up_at", `${today}T23:59:59.999Z`)
    .order("next_follow_up_at", { ascending: true });

  if (error) {
    return { data: [], error: error.message };
  }

  const contacts: Contact[] = (data ?? []).map((c: any) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    contact_type: c.contact_type,
    company: c.company_name ?? c.company,
    job_title: c.job_title,
    tags: Array.isArray(c.tags) ? c.tags : [],
    notes: c.notes,
    last_emailed_at: c.last_emailed_at,
    email_count: c.email_count,
    total_calls: c.total_calls,
    outreach_status: c.outreach_status,
    last_contacted_at: c.last_contacted_at,
    next_follow_up_at: c.next_follow_up_at,
    contact_frequency: c.contact_frequency,
    company_name: c.company_name,
    decision_maker_name: c.decision_maker_name,
    industry: c.industry,
    budget_range: c.budget_range,
    company_size: c.company_size,
    website: c.website,
    partnership_type: c.partnership_type,
    platform: c.platform,
    follower_count: c.follower_count,
    niche: c.niche,
    engagement_rate: c.engagement_rate,
    audience_demographics: c.audience_demographics,
    media_kit_url: c.media_kit_url,
    created_by: c.created_by,
    created_by_name: c.created_by_profile?.full_name ?? null,
    created_at: c.created_at,
    updated_at: c.updated_at,
    deleted_at: c.deleted_at,
  }));

  return { data: contacts, error: null };
}

// ---------------------------------------------------------------------------
// Get contacts not contacted in 7+ days (at-risk)
// ---------------------------------------------------------------------------

export async function getAtRiskContacts(): Promise<{
  data: Contact[];
  error: string | null;
}> {
  const admin = createAdminClient();
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await admin
    .from("contacts")
    .select(
      `
      *,
      created_by_profile:profiles!contacts_created_by_fkey(full_name)
    `
    )
    .is("deleted_at", null)
    .or(`last_contacted_at.is.null,last_contacted_at.lt.${sevenDaysAgo}`)
    .not("outreach_status", "eq", "deal_closed")
    .not("outreach_status", "eq", "not_interested")
    .order("last_contacted_at", { ascending: true, nulls_first: true });

  if (error) {
    return { data: [], error: error.message };
  }

  const contacts: Contact[] = (data ?? []).map((c: any) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone,
    contact_type: c.contact_type,
    company: c.company_name ?? c.company,
    job_title: c.job_title,
    tags: Array.isArray(c.tags) ? c.tags : [],
    notes: c.notes,
    last_emailed_at: c.last_emailed_at,
    email_count: c.email_count,
    total_calls: c.total_calls,
    outreach_status: c.outreach_status,
    last_contacted_at: c.last_contacted_at,
    next_follow_up_at: c.next_follow_up_at,
    contact_frequency: c.contact_frequency,
    company_name: c.company_name,
    decision_maker_name: c.decision_maker_name,
    industry: c.industry,
    budget_range: c.budget_range,
    company_size: c.company_size,
    website: c.website,
    partnership_type: c.partnership_type,
    platform: c.platform,
    follower_count: c.follower_count,
    niche: c.niche,
    engagement_rate: c.engagement_rate,
    audience_demographics: c.audience_demographics,
    media_kit_url: c.media_kit_url,
    created_by: c.created_by,
    created_by_name: c.created_by_profile?.full_name ?? null,
    created_at: c.created_at,
    updated_at: c.updated_at,
    deleted_at: c.deleted_at,
  }));

  return { data: contacts, error: null };
}
