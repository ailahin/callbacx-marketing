import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/client";
import { revalidatePath } from "next/cache";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { action, ...params } = body as { action?: string } & Record<string, unknown>;

  const admin = createAdminClient();

  if (action === "add_note") {
    const { enquiry_type, enquiry_id, note, admin_id, admin_name } = params as {
      enquiry_type: "influencer" | "brand" | "general";
      enquiry_id: string;
      note: string;
      admin_id: string;
      admin_name: string;
    };

    if (!enquiry_type || !enquiry_id || !note || !admin_id || !admin_name) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const tableMap = {
      influencer: "influencer_enquiries",
      brand: "brand_enquiries",
      general: "contact_enquiries",
    };
    const table = tableMap[enquiry_type];

    // Get current notes
    const { data: current } = await admin.from(table).select("notes").eq("id", enquiry_id).single();

    const newNote = {
      id: crypto.randomUUID(),
      admin_id,
      admin_name,
      note,
      created_at: new Date().toISOString(),
    };

    const existingNotes = Array.isArray(current?.notes) ? current.notes : [];
    const { error } = await admin
      .from(table)
      .update({ notes: [...existingNotes, newNote], updated_at: new Date().toISOString() })
      .eq("id", enquiry_id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    revalidatePath("/staff-portal/enquiries");
    return NextResponse.json({ success: true });
  }

  // Get activity timeline
  const { enquiry_type, enquiry_id } = params as {
    enquiry_type: "influencer" | "brand" | "general";
    enquiry_id: string;
  };

  if (!enquiry_type || !enquiry_id) {
    return NextResponse.json({ error: "Missing enquiry_type or enquiry_id" }, { status: 400 });
  }

  const tableMap = {
    influencer: "influencer_enquiries",
    brand: "brand_enquiries",
    general: "contact_enquiries",
  };
  const table = tableMap[enquiry_type];

  // Fetch enquiry with notes
  const { data: enquiry, error } = await admin
    .from(table)
    .select("id, status, priority, assigned_to, notes, created_at, updated_at")
    .eq("id", enquiry_id)
    .is("deleted_at", null)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Fetch email logs
  const { data: emailLogs } = await admin
    .from("email_logs")
    .select("*")
    .eq("enquiry_type", enquiry_type)
    .eq("enquiry_id", enquiry_id)
    .order("created_at", { ascending: true });

  // Build timeline events
  const events: any[] = [];

  // Enquiry created
  events.push({
    id: `created-${enquiry.id}`,
    type: "note",
    title: "Enquiry Received",
    description: `New ${enquiry_type} enquiry submitted`,
    timestamp: enquiry.created_at,
    metadata: { source: "website" },
  });

  // Notes
  if (enquiry.notes && Array.isArray(enquiry.notes)) {
    for (const note of enquiry.notes) {
      events.push({
        id: `note-${note.id}`,
        type: "note",
        title: "Internal Note Added",
        description: note.note,
        timestamp: note.created_at,
        user: { name: note.admin_name },
        metadata: { admin_id: note.admin_id },
      });
    }
  }

  // Status changes (we'd need to track this separately in production)
  // For now, show current status
  events.push({
    id: `status-${enquiry.id}`,
    type: "status_change",
    title: `Status: ${enquiry.status}`,
    description: `Current status is ${enquiry.status}`,
    timestamp: enquiry.updated_at,
    metadata: { status: enquiry.status },
  });

  // Priority
  events.push({
    id: `priority-${enquiry.id}`,
    type: "priority_change",
    title: `Priority: ${enquiry.priority}`,
    description: `Current priority is ${enquiry.priority}`,
    timestamp: enquiry.updated_at,
    metadata: { priority: enquiry.priority },
  });

  // Assignment
  if (enquiry.assigned_to) {
    events.push({
      id: `assignment-${enquiry.id}`,
      type: "assignment",
      title: "Assigned to Staff",
      description: `Enquiry assigned to staff member`,
      timestamp: enquiry.updated_at,
      metadata: { assigned_to: enquiry.assigned_to },
    });
  }

  // Email logs
  if (emailLogs) {
    for (const log of emailLogs) {
      events.push({
        id: `email-${log.id}`,
        type: "email",
        title: `Email ${log.direction === "outbound" ? "Sent" : "Received"}: ${log.subject}`,
        description: `${log.direction === "outbound" ? "To" : "From"}: ${log.to_email}`,
        timestamp: log.created_at,
        user: log.sent_by ? { name: "Staff" } : { name: "Enquirer" },
        emailLog: {
          status: log.status,
          subject: log.subject,
          template_key: log.template_key,
          provider_message_id: log.provider_message_id,
        },
        metadata: { direction: log.direction, log_id: log.id },
      });
    }
  }

  // Sort by timestamp
  events.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  return NextResponse.json({ events });
}