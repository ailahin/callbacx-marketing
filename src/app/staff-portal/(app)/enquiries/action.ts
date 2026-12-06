"use server";

import { createAdminClient } from "@/lib/supabase/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import net from "net";
import tls from "tls";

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

export interface GeneralEnquiry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  website: string | null;
  subject: string | null;
  how_did_you_hear: string | null;
  preferred_contact: string | null;
  best_time: string | null;
  message: string;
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
// List general enquiries
// ---------------------------------------------------------------------------

export async function listGeneralEnquiries(
  filters: EnquiryFilters = {}
): Promise<{
  data: GeneralEnquiry[];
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
    .from("contact_enquiries")
    .select(
      `
      *,
      assigned:profiles!contact_enquiries_assigned_to_fkey(full_name)
    `,
      { count: "exact" }
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (search) {
    query = query.or(
      `name.ilike.%${search}%,email.ilike.%${search}%,company.ilike.%${search}%,subject.ilike.%${search}%`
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

  const enquiries: GeneralEnquiry[] = (data ?? []).map((e: any) => ({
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
// Get single general enquiry
// ---------------------------------------------------------------------------

export async function getGeneralEnquiry(id: string): Promise<{
  data: GeneralEnquiry | null;
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("contact_enquiries")
    .select(
      `
      *,
      assigned:profiles!contact_enquiries_assigned_to_fkey(full_name)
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

export async function updateGeneralEnquiry(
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
    .from("contact_enquiries")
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
    .from("contact_enquiries")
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

// ---------------------------------------------------------------------------
// Email Logs & Communication
// ---------------------------------------------------------------------------

export interface EmailLog {
  id: string;
  enquiry_type: "influencer" | "brand" | "general";
  enquiry_id: string;
  direction: "outbound" | "inbound";
  to_email: string;
  from_email: string;
  cc: string[];
  bcc: string[];
  subject: string;
  body_text: string | null;
  body_html: string | null;
  template_key: string | null;
  sent_by: string | null;
  sent_by_name: string | null;
  sent_at: string | null;
  status: "pending" | "sent" | "delivered" | "opened" | "clicked" | "bounced" | "failed";
  provider_message_id: string | null;
  provider_response: Record<string, unknown> | null;
  opened_at: string | null;
  clicked_at: string | null;
  error_message: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface EmailLogFilters {
  enquiry_type: "influencer" | "brand" | "general";
  enquiry_id: string;
  limit?: number;
  offset?: number;
}

export async function listEmailLogs(
  filters: EmailLogFilters
): Promise<{ data: EmailLog[]; total: number; error: string | null }> {
  const { enquiry_type, enquiry_id, limit = 50, offset = 0 } = filters;
  const admin = createAdminClient();

  const { data, error, count } = await admin
    .from("email_logs")
    .select(
      `
      *,
      sent_by_profile:profiles!email_logs_sent_by_fkey(full_name)
    `,
      { count: "exact" }
    )
    .eq("enquiry_type", enquiry_type)
    .eq("enquiry_id", enquiry_id)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return { data: [], total: 0, error: error.message };
  }

  const logs: EmailLog[] = (data ?? []).map((e: any) => ({
    ...e,
    sent_by_name: e.sent_by_profile?.full_name ?? null,
  }));

  return { data: logs, total: count ?? 0, error: null };
}

export interface SendEmailInput {
  enquiry_type: "influencer" | "brand" | "general";
  enquiry_id: string;
  to_email: string;
  from_email: string;
  cc?: string[];
  bcc?: string[];
  subject: string;
  body_text: string;
  body_html?: string;
  template_key?: string | null;
  admin_id: string;
  admin_name: string;
}

// ---------------------------------------------------------------------------
// Outlook SMTP transport (Node built-in net/tls, no external dependency)
// ---------------------------------------------------------------------------

function base64(str: string): string {
  return Buffer.from(str).toString("base64");
}

async function sendViaSmtp(
  input: SendEmailInput
): Promise<{ success: boolean; messageId?: string; error: string | null }> {
  const host = process.env.SMTP_HOST || "smtp.office365.com";
  const port = parseInt(process.env.SMTP_PORT || "587", 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || input.from_email;

  if (!user || !pass) {
    return { success: false, error: "SMTP_USER or SMTP_PASS not configured" };
  }

  return new Promise((resolve, reject) => {
    const socket = net.connect({ host, port });
    let buffer = "";
    let commandResolve: ((value: string) => void) | null = null;
    let commandTimeout: NodeJS.Timeout | null = null;

    const clearTimeout = () => {
      if (commandTimeout) { clearTimeout(commandTimeout); commandTimeout = null; }
    };

    const expectLine = (): Promise<string> => {
      return new Promise((res, rej) => {
        clearTimeout();
        commandResolve = res;
        commandTimeout = setTimeout(() => {
          commandResolve = null;
          rej(new Error("SMTP timeout"));
          socket.destroy();
        }, 15000);
      });
    };

    const send = (line: string) => {
      socket.write(line + "\r\n");
    };

    socket.on("data", (chunk: Buffer) => {
      buffer += chunk.toString();
      while (buffer.includes("\r\n")) {
        const idx = buffer.indexOf("\r\n");
        const line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 2);
        if (commandResolve) {
          const r = commandResolve;
          commandResolve = null;
          clearTimeout();
          r(line);
        }
      }
    });

    socket.on("error", (e: Error) => {
      clearTimeout();
      if (commandResolve) {
        const r = commandResolve;
        commandResolve = null;
        r("ERROR:" + e.message);
      } else {
        reject(e);
      }
    });

    socket.on("connect", async () => {
      try {
        // 1. Read greeting
        let line = await expectLine();
        if (!line.startsWith("220")) throw new Error("Bad greeting: " + line);

        // 2. EHLO
        send("EHLO " + host);
        line = await expectLine();
        if (!line.startsWith("250")) throw new Error("EHLO failed: " + line);

        // 3. STARTTLS
        send("STARTTLS");
        line = await expectLine();
        if (!line.startsWith("220")) throw new Error("STARTTLS failed: " + line);

        // 4. Upgrade to TLS
        const tlsSocket = tls.connect({
          host,
          servername: host,
          socket,
          rejectUnauthorized: false,
        });

        let tlsBuffer = "";
        let tlsResolve: ((value: string) => void) | null = null;
        let tlsTimeout: NodeJS.Timeout | null = null;

        const clearTlsTimeout = () => {
          if (tlsTimeout) { clearTimeout(tlsTimeout); tlsTimeout = null; }
        };

        const tlsExpectLine = (): Promise<string> => {
          return new Promise((res, rej) => {
            clearTlsTimeout();
            tlsResolve = res;
            tlsTimeout = setTimeout(() => {
              tlsResolve = null;
              rej(new Error("SMTP TLS timeout"));
              tlsSocket.destroy();
            }, 15000);
          });
        };

        const tlsSend = (line: string) => {
          tlsSocket.write(line + "\r\n");
        };

        tlsSocket.on("data", (chunk: Buffer) => {
          tlsBuffer += chunk.toString();
          while (tlsBuffer.includes("\r\n")) {
            const idx = tlsBuffer.indexOf("\r\n");
            const line2 = tlsBuffer.slice(0, idx);
            tlsBuffer = tlsBuffer.slice(idx + 2);
            if (tlsResolve) {
              const r = tlsResolve;
              tlsResolve = null;
              clearTlsTimeout();
              r(line2);
            }
          }
        });

        tlsSocket.on("error", (e: Error) => {
          clearTlsTimeout();
          if (tlsResolve) {
            const r = tlsResolve;
            tlsResolve = null;
            r("ERROR:" + e.message);
          } else {
            reject(e);
          }
        });

        await new Promise((res) => tlsSocket.once("secureConnect", res));

        // 5. EHLO over TLS
        tlsSend("EHLO " + host);
        line = await tlsExpectLine();
        if (!line.startsWith("250")) throw new Error("EHLO (TLS) failed: " + line);

        // 6. AUTH LOGIN
        tlsSend("AUTH LOGIN");
        line = await tlsExpectLine();
        if (!line.startsWith("334")) throw new Error("AUTH LOGIN failed: " + line);

        // 7. Send username (base64)
        tlsSend(base64(user));
        line = await tlsExpectLine();
        if (!line.startsWith("334")) throw new Error("Username failed: " + line);

        // 8. Send password (base64)
        tlsSend(base64(pass));
        line = await tlsExpectLine();
        if (!line.startsWith("235")) throw new Error("Password failed: " + line);

        // 9. MAIL FROM
        tlsSend(`MAIL FROM:<${from}>`);
        line = await tlsExpectLine();
        if (!line.startsWith("250")) throw new Error("MAIL FROM failed: " + line);

        // 10. RCPT TO
        tlsSend(`RCPT TO:<${input.to_email}>`);
        line = await tlsExpectLine();
        if (!line.startsWith("250")) throw new Error("RCPT TO failed: " + line);

        // 11. DATA
        tlsSend("DATA");
        line = await tlsExpectLine();
        if (!line.startsWith("354")) throw new Error("DATA failed: " + line);

        // 12. Send email content
        const emailContent = [
          `From: ${from}`,
          `To: ${input.to_email}`,
          `Subject: ${input.subject}`,
          `MIME-Version: 1.0`,
          `Content-Type: text/html; charset="utf-8"`,
          "",
          input.body_html || input.body_text,
          "",
        ].join("\r\n");

        tlsSend(emailContent);
        tlsSend(".");
        line = await tlsExpectLine();
        if (!line.startsWith("250")) throw new Error("Message send failed: " + line);

        const msgIdMatch = line.match(/<([^>]+)>/);
        const messageId = msgIdMatch ? msgIdMatch[1] : undefined;

        // 13. QUIT
        tlsSend("QUIT");
        await tlsExpectLine();

        tlsSocket.end();
        resolve({ success: true, messageId, error: null });
      } catch (e) {
        try { socket.destroy(); } catch {}
        try { reject(e); } catch {}
      }
    });
  });
}

// ... rest of sendAndLogEmail
export async function sendAndLogEmail(
  input: SendEmailInput
): Promise<{ success: boolean; emailLogId?: string; error: string | null }> {
  const admin = createAdminClient();

  // 1. Create pending email log
  const { data: logData, error: logError } = await admin
    .from("email_logs")
    .insert({
      enquiry_type: input.enquiry_type,
      enquiry_id: input.enquiry_id,
      direction: "outbound",
      to_email: input.to_email,
      from_email: input.from_email,
      cc: input.cc ?? [],
      bcc: input.bcc ?? [],
      subject: input.subject,
      body_text: input.body_text,
      body_html: input.body_html ?? null,
      template_key: input.template_key ?? null,
      sent_by: input.admin_id,
      status: "pending",
      metadata: { sent_by_name: input.admin_name },
    })
    .select("id")
    .single();

  if (logError || !logData) {
    return { success: false, error: logError?.message ?? "Failed to create email log" };
  }

  const emailLogId = logData.id;

  // 2. Send via Outlook SMTP if configured, otherwise Resend
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;

  if (smtpUser && smtpPass) {
    try {
      const result = await sendViaSmtp(input);
      if (!result.success) {
        await admin
          .from("email_logs")
          .update({
            status: "failed",
            error_message: result.error ?? "SMTP send failed",
          })
          .eq("id", emailLogId);
        return { success: false, error: result.error };
      }

      await admin
        .from("email_logs")
        .update({
          status: "sent",
          sent_at: new Date().toISOString(),
          provider_message_id: result.messageId ?? null,
          provider_response: { provider: "smtp" },
        })
        .eq("id", emailLogId);

      const tableMap = {
        influencer: "influencer_enquiries",
        brand: "brand_enquiries",
        general: "contact_enquiries",
      };
      const table = tableMap[input.enquiry_type];
      await admin
        .from(table)
        .update({ status: "contacted", updated_at: new Date().toISOString() })
        .eq("id", input.enquiry_id)
        .eq("status", "new");

      revalidatePath("/staff-portal/enquiries");
      return { success: true, emailLogId, error: null };
    } catch (err) {
      await admin
        .from("email_logs")
        .update({
          status: "failed",
          error_message: err instanceof Error ? err.message : "Unknown SMTP error",
        })
        .eq("id", emailLogId);
      return { success: false, error: err instanceof Error ? err.message : "Failed to send email via SMTP" };
    }
  }

  // 2b. Send via Resend (fallback)
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Callbacx <onboarding@resend.dev>";

  if (!apiKey) {
    // Update log as failed
    await admin
      .from("email_logs")
      .update({ status: "failed", error_message: "RESEND_API_KEY not configured" })
      .eq("id", emailLogId);
    return { success: false, error: "Email service not configured" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [input.to_email],
        cc: input.cc,
        bcc: input.bcc,
        subject: input.subject,
        text: input.body_text,
        html: input.body_html ?? undefined,
      }),
    });

    const responseData = await res.json();

    if (!res.ok) {
      await admin
        .from("email_logs")
        .update({
          status: "failed",
          error_message: responseData.message ?? "Send failed",
          provider_response: responseData,
        })
        .eq("id", emailLogId);
      return { success: false, error: responseData.message ?? "Failed to send email" };
    }

    // 3. Update log with success
    await admin
      .from("email_logs")
      .update({
        status: "sent",
        sent_at: new Date().toISOString(),
        provider_message_id: responseData.id,
        provider_response: responseData,
      })
      .eq("id", emailLogId);

    // 4. Update enquiry status to "contacted" if it's "new"
    const tableMap = {
      influencer: "influencer_enquiries",
      brand: "brand_enquiries",
      general: "contact_enquiries",
    };
    const table = tableMap[input.enquiry_type];
    await admin
      .from(table)
      .update({ status: "contacted", updated_at: new Date().toISOString() })
      .eq("id", input.enquiry_id)
      .eq("status", "new");

    revalidatePath("/staff-portal/enquiries");
    return { success: true, emailLogId, error: null };
  } catch (err) {
    await admin
      .from("email_logs")
      .update({
        status: "failed",
        error_message: err instanceof Error ? err.message : "Unknown error",
      })
      .eq("id", emailLogId);
    return { success: false, error: err instanceof Error ? err.message : "Failed to send email" };
  }
}

export interface UpdateEmailLogInput {
  id: string;
  status?: "pending" | "sent" | "delivered" | "opened" | "clicked" | "bounced" | "failed";
  opened_at?: string;
  clicked_at?: string;
  error_message?: string | null;
  provider_response?: Record<string, unknown> | null;
}

export async function updateEmailLog(
  input: UpdateEmailLogInput
): Promise<{ success: boolean; error: string | null }> {
  const admin = createAdminClient();

  const updates: any = { updated_at: new Date().toISOString() };
  if (input.status) updates.status = input.status;
  if (input.opened_at) updates.opened_at = input.opened_at;
  if (input.clicked_at) updates.clicked_at = input.clicked_at;
  if (input.error_message !== undefined) updates.error_message = input.error_message;
  if (input.provider_response) updates.provider_response = input.provider_response;

  const { error } = await admin
    .from("email_logs")
    .update(updates)
    .eq("id", input.id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/staff-portal/enquiries");
  return { success: true, error: null };
}