import { promises as fs } from "node:fs";
import path from "node:path";
import { z } from "zod";

/**
 * General enquiry storage + notification.
 *
 * Storage: uses Supabase when configured (NEXT_PUBLIC_SUPABASE_URL +
 * SUPABASE_SERVICE_ROLE_KEY). Falls back to a local JSON file otherwise.
 *
 * Email: sends via Resend when RESEND_API_KEY is set.
 */

export const generalEnquirySchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().optional().default(""),
  company: z.string().trim().optional().default(""),
  website: z.string().trim().optional().or(z.literal("")).default(""),
  subject: z.enum(["partnership", "press", "careers", "support", "billing", "feedback", "other"], {
    errorMap: () => ({ message: "Please select a subject" }),
  }).optional().or(z.literal("")).transform(val => val === "" ? undefined : val),
  how_did_you_hear: z.enum(["search", "social", "referral", "advertisement", "event", "other"], {
    errorMap: () => ({ message: "Please select an option" }),
  }).optional().or(z.literal("")).transform(val => val === "" ? undefined : val),
  preferred_contact: z.enum(["email", "phone", "either"], {
    errorMap: () => ({ message: "Please select an option" }),
  }).optional().or(z.literal("")).transform(val => val === "" ? undefined : val),
  best_time: z.enum(["morning", "afternoon", "evening", "anytime"], {
    errorMap: () => ({ message: "Please select an option" }),
  }).optional().or(z.literal("")).transform(val => val === "" ? undefined : val),
  message: z.string().trim().min(1, "Message is required"),
  // Honeypot — must be empty
  honeypot: z.string().optional().default(""),
});

export type GeneralEnquiryInput = z.infer<typeof generalEnquirySchema>;

export interface GeneralEnquiry extends GeneralEnquiryInput {
  id: string;
  createdAt: string;
  status?: string;
  priority?: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "general-enquiries.json");

async function ensureStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, "[]", "utf8");
  }
}

async function readFileStore(): Promise<GeneralEnquiry[]> {
  await ensureStore();
  const raw = await fs.readFile(DATA_FILE, "utf8");
  try {
    return JSON.parse(raw) as GeneralEnquiry[];
  } catch {
    return [];
  }
}

async function appendFileStore(record: GeneralEnquiry): Promise<void> {
  const all = await readFileStore();
  all.unshift(record);
  await fs.writeFile(DATA_FILE, JSON.stringify(all, null, 2), "utf8");
}

function supabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export async function createGeneralEnquiry(
  input: GeneralEnquiryInput
): Promise<GeneralEnquiry> {
  const record: GeneralEnquiry = {
    ...input,
    id: `gen_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };

  if (supabaseConfigured()) {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string
    );
    const { error } = await supabase.from("contact_enquiries").insert({
      name: record.fullName,
      email: record.email,
      phone: record.phone,
      company: record.company,
      website: record.website,
      subject: record.subject,
      how_did_you_hear: record.how_did_you_hear,
      preferred_contact: record.preferred_contact,
      best_time: record.best_time,
      message: record.message,
    });
    if (error) throw new Error(error.message);
  } else {
    await appendFileStore(record);
  }

  return record;
}

export interface ListGeneralEnquiriesParams {
  search?: string;
  status?: string;
  priority?: string;
  limit?: number;
  offset?: number;
}

export async function listGeneralEnquiries(params: ListGeneralEnquiriesParams = {}): Promise<{ enquiries: GeneralEnquiry[]; total: number }> {
  const { search, status, priority, limit = 25, offset = 0 } = params;

  if (supabaseConfigured()) {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string
    );

    let query = supabase
      .from("contact_enquiries")
      .select("*", { count: "exact" })
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (search) {
      query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%,message.ilike.%${search}%`);
    }
    if (status) {
      query = query.eq("status", status);
    }
    if (priority) {
      query = query.eq("priority", priority);
    }

    const { data, error, count } = await query;
    if (error) throw new Error(error.message);
    return { enquiries: (data ?? []) as GeneralEnquiry[], total: count ?? 0 };
  }

  // Fallback to file store with manual filtering
  const all = await readFileStore();
  let filtered = all;

  if (search) {
    const searchLower = search.toLowerCase();
    filtered = filtered.filter(
      (e) =>
        e.fullName.toLowerCase().includes(searchLower) ||
        e.email.toLowerCase().includes(searchLower) ||
        e.message.toLowerCase().includes(searchLower)
    );
  }
  if (status) {
    filtered = filtered.filter((e) => e.status === status);
  }
  if (priority) {
    filtered = filtered.filter((e) => e.priority === priority);
  }

  const total = filtered.length;
  const enquiries = filtered.slice(offset, offset + limit);
  return { enquiries, total };
}

/**
 * Send the admin notification email via Resend when configured.
 * Returns true when an email was sent, false when skipped.
 */
export async function sendGeneralEnquiryEmail(record: GeneralEnquiry): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_EMAIL || process.env.ADMIN_EMAIL;
  if (!apiKey || !to) return false;

  const from = process.env.EMAIL_FROM || "Callbacx <onboarding@resend.dev>";
  const subject = `New general enquiry — ${record.fullName}`;
  const text = [
    `New general enquiry received:`,
    ``,
    `Name: ${record.fullName}`,
    `Email: ${record.email}`,
    record.phone ? `Phone: ${record.phone}` : undefined,
    record.company ? `Company: ${record.company}` : undefined,
    record.website ? `Website: ${record.website}` : undefined,
    record.subject ? `Subject: ${record.subject}` : undefined,
    record.how_did_you_hear ? `How did you hear: ${record.how_did_you_hear}` : undefined,
    record.preferred_contact ? `Preferred contact: ${record.preferred_contact}` : undefined,
    record.best_time ? `Best time: ${record.best_time}` : undefined,
    ``,
    `Message:`,
    record.message || "—",
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], subject, text }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
