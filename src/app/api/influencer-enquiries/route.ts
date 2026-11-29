import { NextResponse } from "next/server";
import {
  influencerEnquirySchema,
  createInfluencerEnquiry,
  listInfluencerEnquiries,
  sendEnquiryEmail,
} from "@/lib/influencer-enquiries";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = influencerEnquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the form fields.", fields: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  // Honeypot: silently accept without storing if filled (bot).
  if (parsed.data.website && parsed.data.website.trim()) {
    return NextResponse.json({ ok: true });
  }

  try {
    const record = await createInfluencerEnquiry(parsed.data);
    // Fire-and-forget email; failure should not block the enquiry being saved.
    void sendEnquiryEmail(record);
    return NextResponse.json({ ok: true, id: record.id }, { status: 201 });
  } catch (err) {
    console.error("Failed to store influencer enquiry:", err);
    return NextResponse.json(
      { error: "Something went wrong saving your enquiry. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const enquiries = await listInfluencerEnquiries();
    return NextResponse.json({ enquiries });
  } catch (err) {
    console.error("Failed to load influencer enquiries:", err);
    return NextResponse.json({ error: "Failed to load enquiries." }, { status: 500 });
  }
}