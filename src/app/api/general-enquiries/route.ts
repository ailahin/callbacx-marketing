import { NextResponse } from "next/server";
import {
  generalEnquirySchema,
  createGeneralEnquiry,
  listGeneralEnquiries,
  sendGeneralEnquiryEmail,
} from "@/lib/general-enquiries";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Check if this is a list request (has pagination params)
  if (body && typeof body === "object" && ("limit" in body || "offset" in body || "search" in body || "status" in body || "priority" in body)) {
    const { search, status, priority, limit = 25, offset = 0 } = body as {
      search?: string;
      status?: string;
      priority?: string;
      limit?: number;
      offset?: number;
    };

    try {
      const result = await listGeneralEnquiries({ search, status, priority, limit, offset });
      return NextResponse.json(result);
    } catch (err) {
      console.error("Failed to load general enquiries:", err);
      return NextResponse.json({ error: "Failed to load enquiries." }, { status: 500 });
    }
  }

  // Otherwise treat as create request
  const parsed = generalEnquirySchema.safeParse(body);
  if (!parsed.success) {
    console.error("Validation failed:", parsed.error.flatten().fieldErrors);
    return NextResponse.json(
      { error: "Please check the form fields.", fields: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  // Honeypot: silently accept without storing if filled (bot).
  if (parsed.data.honeypot && parsed.data.honeypot.trim()) {
    return NextResponse.json({ ok: true });
  }

  try {
    const record = await createGeneralEnquiry(parsed.data);
    // Fire-and-forget email; failure should not block the enquiry being saved.
    void sendGeneralEnquiryEmail(record);
    return NextResponse.json({ ok: true, id: record.id }, { status: 201 });
  } catch (err) {
    console.error("Failed to store general enquiry:", err);
    return NextResponse.json(
      { error: "Something went wrong saving your enquiry. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const result = await listGeneralEnquiries();
    return NextResponse.json(result);
  } catch (err) {
    console.error("Failed to load general enquiries:", err);
    return NextResponse.json({ error: "Failed to load enquiries." }, { status: 500 });
  }
}
