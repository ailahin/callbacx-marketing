import { promises as fs } from "node:fs";
import path from "node:path";
import { z } from "zod";

/**
 * Influencer enquiry storage + notification.
 *
 * Storage: uses Supabase when configured (NEXT_PUBLIC_SUPABASE_URL +
 * SUPABASE_SERVICE_ROLE_KEY and a `influencer_enquiries` table), otherwise
 * falls back to a local JSON file so the admin portal works out of the box.
 *
 * Email: sends via Resend when RESEND_API_KEY is set. Configure CONTACT_EMAIL
 * (or ADMIN_EMAIL) as the recipient. When not configured, email is skipped.
 */

export const influencerEnquirySchema = z.object({
  name: z.string().trim().min(1, "Full name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  country: z.string().trim().optional().default(""),
  platform: z.string().trim().min(1, "Primary platform is required"),
  profileLink: z.string().trim().min(1, "Profile link is required"),
  otherLinks: z.string().trim().optional().default(""),
  niche: z.string().trim().min(1, "Niche is required"),
  audienceSize: z.string().trim().optional().default(""),
  about: z.string().trim().optional().default(""),
  // Honeypot — must be empty
  website: z.string().optional().default(""),
});

export type InfluencerEnquiryInput = z.infer<typeof influencerEnquirySchema>;

export interface InfluencerEnquiry extends InfluencerEnquiryInput {
  id: string;
  createdAt: string;
}

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "influencer-enquiries.json");

async function ensureStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, "[]", "utf8");
  }
}

async function readFileStore(): Promise<InfluencerEnquiry[]> {
  await ensureStore();
  const raw = await fs.readFile(DATA_FILE, "utf8");
  try {
    return JSON.parse(raw) as InfluencerEnquiry[];
  } catch {
    return [];
  }
}

async function appendFileStore(record: InfluencerEnquiry): Promise<void> {
  const all = await readFileStore();
  all.unshift(record);
  await fs.writeFile(DATA_FILE, JSON.stringify(all, null, 2), "utf8");
}

function supabaseConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export async function createInfluencerEnquiry(
  input: InfluencerEnquiryInput
): Promise<InfluencerEnquiry> {
  const record: InfluencerEnquiry = {
    ...input,
    id: `inf_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
  };

  if (supabaseConfigured()) {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string
    );
    const { data, error } = await supabase.from("influencer_enquiries").insert({
      name: record.name,
      email: record.email,
      country: record.country,
      platform: record.platform,
      profile_link: record.profileLink,
      other_links: record.otherLinks,
      niche: record.niche,
      audience_size: record.audienceSize,
      about: record.about,
    }).select("id, created_at").single();
    if (error) throw new Error(error.message);
    // Use the database-generated id and created_at
    record.id = data.id;
    record.createdAt = data.created_at;
  } else {
    await appendFileStore(record);
  }

  return record;
}

export async function listInfluencerEnquiries(): Promise<InfluencerEnquiry[]> {
  if (supabaseConfigured()) {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.SUPABASE_SERVICE_ROLE_KEY as string
    );
    const { data, error } = await supabase
      .from("influencer_enquiries")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []) as InfluencerEnquiry[];
  }
  return readFileStore();
}

/**
 * Send the admin notification email via Resend when configured.
 * Returns true when an email was sent, false when skipped.
 */
export async function sendEnquiryEmail(record: InfluencerEnquiry): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_EMAIL || process.env.ADMIN_EMAIL;
  if (!apiKey || !to) return false;

  const from = process.env.EMAIL_FROM || "Callbacx <onboarding@resend.dev>";
  const subject = `New influencer enquiry — ${record.name}`;
  const text = [
    `New influencer enquiry received:`,
    ``,
    `Name: ${record.name}`,
    `Email: ${record.email}`,
    `Country: ${record.country || "—"}`,
    `Primary platform: ${record.platform}`,
    `Profile link: ${record.profileLink}`,
    `Other links: ${record.otherLinks || "—"}`,
    `Niche: ${record.niche}`,
    `Audience size: ${record.audienceSize || "—"}`,
    ``,
    `About:`,
    record.about || "—",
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