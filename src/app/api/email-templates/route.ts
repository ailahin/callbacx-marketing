import { NextResponse } from "next/server";
import { getAllTemplates, getTemplate, renderTemplate } from "@/lib/email-templates";

export const runtime = "nodejs";

export async function GET() {
  const templates = getAllTemplates().map((t) => ({
    key: t.key,
    name: t.name,
    description: t.description,
    variables: t.variables,
  }));
  return NextResponse.json({ templates });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { template_key, enquiry_id, enquiry_type, admin_name } = body as {
    template_key: string;
    enquiry_id: string;
    enquiry_type: "influencer" | "brand" | "general";
    admin_name: string;
  };

  if (!template_key || !enquiry_id || !enquiry_type) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const template = getTemplate(template_key);
  if (!template) {
    return NextResponse.json({ error: "Template not found" }, { status: 404 });
  }

  // In a real app, you'd fetch the enquiry data to populate variables
  // For now, we'll use placeholder data
  const variables: Record<string, string> = {
    name: "John Doe",
    company: "Acme Corp",
    enquiry_id,
    response_date: new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString(),
    enquiry_date: new Date().toLocaleDateString(),
    sender_name: admin_name || "Callbacx Team",
    campaign_name: "Q1 Campaign",
    campaign_type: "Influencer Marketing",
    budget: "$10,000",
    timeline: "8 weeks",
    deliverables: "10 posts, 5 stories, 3 reels",
    notes: "Looking forward to working together!",
    reason: "budget constraints",
  };

  const { subject, bodyText, bodyHtml } = renderTemplate(template, variables);

  return NextResponse.json({ subject, bodyText, bodyHtml });
}