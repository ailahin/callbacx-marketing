"use client";

import * as React from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import {
  MailIcon,
  MessageSquareIcon,
  ClockIcon,
  UserIcon,
  ExternalLinkIcon,
  PlusIcon,
} from "lucide-react";

interface TimelineEvent {
  id: string;
  type: "email" | "note" | "status_change" | "priority_change" | "assignment" | "task";
  title: string;
  description: string;
  timestamp: string;
  user?: { name: string; avatar?: string };
  metadata?: Record<string, unknown>;
  emailLog?: {
    status: string;
    subject: string;
    template_key: string | null;
    provider_message_id: string | null;
  };
}

interface ActivityTimelineProps {
  enquiryType: "influencer" | "brand" | "general";
  enquiryId: string;
  adminId: string;
  adminName: string;
  initialEvents?: TimelineEvent[];
}

const TYPE_LABELS: Record<TimelineEvent["type"], string> = {
  email: "Email",
  note: "Note",
  status_change: "Status Change",
  priority_change: "Priority Change",
  assignment: "Assignment",
  task: "Task",
};

const TYPE_COLORS: Record<TimelineEvent["type"], string> = {
  email: "border-brand-500 dark:border-brand-500",
  note: "border-success-500 dark:border-success-500",
  status_change: "border-warning-500 dark:border-warning-500",
  priority_change: "border-accent-500 dark:border-accent-500",
  assignment: "border-sage-500 dark:border-sage-500",
  task: "border-neutral-500 dark:border-neutral-500",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-warning-100 text-warning-700 dark:bg-warning-900/20 dark:text-warning-400",
  sent: "bg-brand-100 text-brand-700 dark:bg-brand-950/20 dark:text-brand-400",
  delivered: "bg-sage-100 text-sage-700 dark:bg-sage-900/20 dark:text-sage-400",
  opened: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400",
  clicked: "bg-accent-100 text-accent-700 dark:bg-accent-900/20 dark:text-accent-400",
  bounced: "bg-error-100 text-error-700 dark:bg-error-900/20 dark:text-error-400",
  failed: "bg-error-100 text-error-700 dark:bg-error-900/20 dark:text-error-400",
};

export function ActivityTimeline({
  enquiryType,
  enquiryId,
  adminId,
  adminName,
  initialEvents = [],
}: ActivityTimelineProps) {
  const [events, setEvents] = React.useState<TimelineEvent[]>(initialEvents);
  const [loading, setLoading] = React.useState(!initialEvents.length);
  const [showAddNote, setShowAddNote] = React.useState(false);
  const [noteText, setNoteText] = React.useState("");

  React.useEffect(() => {
    if (!initialEvents.length) {
      loadEvents();
    }
  }, [enquiryType, enquiryId]);

  async function loadEvents() {
    setLoading(true);
    try {
      const res = await fetch("/api/enquiry-activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enquiry_type: enquiryType, enquiry_id: enquiryId }),
      });
      if (res.ok) {
        const data = await res.json();
        setEvents(data.events ?? []);
      }
    } catch {
      // Silently fail
    } finally {
      setLoading(false);
    }
  }

  async function addNote() {
    if (!noteText.trim()) return;
    setShowAddNote(false);
    try {
      const res = await fetch("/api/enquiry-activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_note",
          enquiry_type: enquiryType,
          enquiry_id: enquiryId,
          note: noteText.trim(),
          admin_id: adminId,
          admin_name: adminName,
        }),
      });
      if (res.ok) {
        setNoteText("");
        loadEvents();
      }
    } catch {}
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-2 text-text-secondary">
          <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Loading activity…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text-primary">Activity Timeline ({events.length})</h3>
        <Button size="sm" variant="outline" onClick={() => setShowAddNote(true)} className="gap-2">
          <PlusIcon className="h-3.5 w-3.5" />
          Add Note
        </Button>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border-subtle dark:border-neutral-700" />

        {events.map((event, index) => (
          <div key={event.id} className="relative flex gap-4">
            {/* Dot & Line */}
            <div className="relative flex-shrink-0 w-12">
              <div
                className={cn(
                  "w-3 h-3 rounded-full border-2 border-surface dark:border-neutral-800 flex-shrink-0",
                  "relative z-10",
                  event.type === "email" ? "bg-brand-500" :
                  event.type === "note" ? "bg-emerald-500" :
                  event.type === "status_change" ? "bg-warning-500" :
                  event.type === "priority_change" ? "bg-accent-500" :
                  event.type === "assignment" ? "bg-sage-500" : "bg-neutral-500"
                )}
              />
              {index < events.length - 1 && (
                <div className="absolute left-1.5 top-5 bottom-0 w-0.5 bg-border-subtle dark:border-neutral-700" />
              )}
            </div>

            {/* Content */}
            <div className={cn("flex-1 min-w-0 pb-6", TYPE_COLORS[event.type])} style={{ borderLeftWidth: "2px" }}>
              <div className="rounded-xl border border-border-subtle bg-surface dark:bg-neutral-800 p-4 dark:border-neutral-800">
                {/* Header */}
                <div className="flex items-center gap-3 mb-2">
                  <span className={cn("px-2 py-0.5 rounded text-xs font-medium", "bg-neutral-100 dark:bg-neutral-800 text-text-secondary")}>
                    {TYPE_LABELS[event.type]}
                  </span>
                  <time className="text-xs text-text-tertiary whitespace-nowrap">
                    {new Date(event.timestamp).toLocaleString()}
                  </time>
                  {event.user && (
                    <span className="text-xs text-text-tertiary flex items-center gap-1">
                      <UserIcon className="h-3 w-3" />
                      {event.user.name}
                    </span>
                  )}
                </div>

                {/* Title */}
                <h4 className="text-sm font-medium text-text-primary mb-1">{event.title}</h4>

                {/* Description */}
                {event.description && (
                  <p className="text-sm text-text-secondary">{event.description}</p>
                )}

                {/* Email-specific details */}
                {event.type === "email" && event.emailLog && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge variant={event.emailLog.status as any} className={cn(STATUS_COLORS[event.emailLog.status], "text-xs")}>
                      {event.emailLog.status}
                    </Badge>
                    {event.emailLog.template_key && event.emailLog.template_key !== "custom" && (
                      <Badge variant="outline" className="text-xs">
                        Template: {event.emailLog.template_key}
                      </Badge>
                    )}
                    {event.emailLog.provider_message_id && (
                      <Button size="sm" variant="ghost" className="gap-1 text-xs h-auto px-2 py-1">
                        <ExternalLinkIcon className="h-3 w-3" />
                        Provider
                      </Button>
                    )}
                  </div>
                )}

                {/* Metadata */}
                {event.metadata && Object.keys(event.metadata).length > 0 && (
                  <details className="mt-3">
                    <summary className="text-xs text-text-tertiary cursor-pointer">View details</summary>
                    <pre className="mt-2 text-xs text-text-secondary bg-neutral-100 dark:bg-neutral-800 p-2 rounded overflow-auto">
                      {JSON.stringify(event.metadata, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            </div>
          </div>
        ))}

        {events.length === 0 && (
          <div className="text-center py-12">
            <ClockIcon className="h-12 w-12 mx-auto text-text-tertiary mb-3" />
            <p className="text-text-secondary">No activity yet</p>
            <Button size="sm" variant="outline" onClick={() => setShowAddNote(true)} className="mt-3">
              Add First Note
            </Button>
          </div>
        )}
      </div>

      {/* Add Note Inline */}
      {showAddNote && (
        <div className="rounded-xl border border-border-subtle bg-surface dark:bg-neutral-800 p-4 dark:border-neutral-800 animate-slide-down">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-text-primary">Add Internal Note</h4>
            <button onClick={() => setShowAddNote(false)} className="p-1 text-text-tertiary hover:text-text-primary">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          <div className="flex gap-2">
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Write a note for the team..."
              rows={3}
              className="flex-1 rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
            <Button onClick={addNote} className="h-fit">Add</Button>
          </div>
        </div>
      )}
    </div>
  );
}