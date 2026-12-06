import { NextResponse } from "next/server";
import { listEmailLogs, sendAndLogEmail } from "@/app/staff-portal/(app)/enquiries/action";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { action, ...params } = body as { action?: string } & Record<string, unknown>;

  if (action === "send") {
    const { enquiry_type, enquiry_id, to_email, subject, body_text, body_html, template_key, admin_id, admin_name, cc, bcc, from_email } = params as {
      enquiry_type: "influencer" | "brand" | "general";
      enquiry_id: string;
      to_email: string;
      subject: string;
      body_text: string;
      body_html?: string;
      template_key?: string | null;
      admin_id: string;
      admin_name: string;
      cc?: string[];
      bcc?: string[];
      from_email?: string;
    };

    if (!enquiry_type || !enquiry_id || !to_email || !subject || !body_text || !admin_id || !admin_name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const result = await sendAndLogEmail({
      enquiry_type,
      enquiry_id,
      to_email,
      from_email: from_email || process.env.EMAIL_FROM || "Callbacx <onboarding@resend.dev>",
      cc,
      bcc,
      subject,
      body_text,
      body_html,
      template_key: template_key ?? null,
      admin_id,
      admin_name,
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 });
    }

    return NextResponse.json({ success: true, emailLogId: result.emailLogId });
  }

  // List emails
  const { enquiry_type, enquiry_id, limit = 50, offset = 0 } = body as {
    enquiry_type: "influencer" | "brand" | "general";
    enquiry_id: string;
    limit?: number;
    offset?: number;
  };

  if (!enquiry_type || !enquiry_id) {
    return NextResponse.json({ error: "Missing enquiry_type or enquiry_id" }, { status: 400 });
  }

  const result = await listEmailLogs({ enquiry_type, enquiry_id, limit, offset });
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  return NextResponse.json({ data: result.data, total: result.total });
}