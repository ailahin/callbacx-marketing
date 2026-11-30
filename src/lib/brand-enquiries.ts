import { promises as fs } from "node:fs";
import path from "node:path";
import { z } from "zod";

/**
 * Brand enquiry storage + notification.
 *
 * Storage: uses Supabase when configured (NEXT_PUBLIC_SUPABASE_URL +
 * SUPABASE_SERVICE_ROLE_KEY and a `brand_enquiries` table), otherwise
 * falls back to a local JSON file so the admin portal works out of the box.
 *
 * Email: sends via Resend when RESEND_API_KEY is set. Configure CONTACT_EMAIL
 * (or ADMIN_EMAIL) as the recipient. When not configured, email is skipped.
 */

export const brandEnquirySchema = z.object({
  companyName: z.string().trim().min(1, "Company name is required"),
  contactName: z.string().trim().min(1, "Contact name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  website: z.string().trim().optional().default(""),
  country: z.string().trim().optional().default(""),
  industry: z.string().trim().optional().default(""),
  monthlyBudget: z.string().trim().optional().default(""),
  campaignGoals: z.string().trim().optional().default(""),
  howDidYouHear: z.string().trim().optional().default(""),
  message: z.string().trim().min(1, "Message is required"),
  // Honeypot — must be empty
  websiteHoneypot: z.string().optional().default(""),
});

export type BrandEnquiryInput = z.infer<typeof brandEnquirySchema>;

export interface BrandEnquiry extends BrandEnquiryInput {
  id: string;
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "brand-enquiries.json");

async function ensureStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, "[]", "utf8");
  }
}

async function readFileStore(): Promise<BrandEnquiry[]> {
  await ensureStore();
  const raw = await fs.readFile(DATA_FILE, "utf8");
  try {
    return JSON.parse(raw) as BrandEnquiry[];
  } catch {
    return [];
  }
}

async function appendFileStore(record: BrandEnquiry): Promise<void> {
  const all = await readFileStore();
  all.unshift(record);
  await fs.writeFile(DATA_FILE, JSON.stringify(all, null, 2), "utf8");
}

function supabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export async function createBrandEnquiry(
  input: BrandEnquiryInput
): Promise<BrandEnquiry> {
  const record: BrandEnquiry = {
    ...input,
    id: `brand_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };

  if (supabaseConfigured()) {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string
    );
    const { error } = await supabase.from("brand_enquiries").insert({
      company_name: record.companyName,
      contact_name: record.contactName,
      email: record.email,
      website: record.website || null,
      country: record.country || null,
      industry: record.industry || null,
      monthly_budget: record.monthlyBudget || null,
      campaign_goals: record.campaignGoals || null,
      how_did_you_hear: record.howDidYouHear || null,
      message: record.message,
    });
    if (error) throw new Error(error.message);
  } else {
    await appendFileStore(record);
  }

  return record;
}

export async function listBrandEnquiries(): Promise<BrandEnquiry[]> {
  if (supabaseConfigured()) {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string
    );
    const { data, error } = await supabase
      .from("brand_enquiries")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as BrandEnquiry[];
  }
  return readFileStore();
}

/**
 * Send the admin notification email via Resend when configured.
 * Returns true when an email was sent, false when skipped.
 */
export async function sendBrandEnquiryEmail(record: BrandEnquiry): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_EMAIL || process.env.ADMIN_EMAIL;
  if (!apiKey || !to) return false;

  const from = process.env.EMAIL_FROM || "Callbacx <onboarding@resend.dev>";
  const subject = `New brand enquiry — ${record.companyName}`;
  const text = [
    `New brand enquiry received:`,
    ``,
    `Company: ${record.companyName}`,
    `Contact: ${record.contactName}`,
    `Email: ${record.email}`,
    `Website: ${record.website || "—"}`,
    `Country: ${record.country || "—"}`,
    `Industry: ${record.industry || "—"}`,
    `Monthly Budget: ${record.monthlyBudget || "—"}`,
    `How did you hear: ${record.howDidYouHear || "—"}`,
    ``,
    `Campaign goals:`,
    record.campaignGoals || "—",
    ``,
    `Message:`,
    record.message || "—",
  ].join("\n");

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
