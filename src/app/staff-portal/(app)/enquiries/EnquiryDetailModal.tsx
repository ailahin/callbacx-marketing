"use client";

import * as React from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import { cn } from "@/lib/utils";
import { EmailLogList } from "./EmailLogList";
import { ActivityTimeline } from "./ActivityTimeline";
import { TaskList } from "@/components/tasks/TaskList";
import { AssignTaskModal } from "@/components/tasks/AssignTaskModal";
import { PlusIcon } from "lucide-react";

interface EnquiryDetailModalProps {
  enquiry:
    | { id: string; [key: string]: unknown }
    | { id: string; [key: string]: unknown }
    | { id: string; [key: string]: unknown };
  type: "influencer" | "brand" | "general";
  staff: Array<{ id: string; full_name: string; email: string }>;
  onClose: () => void;
  onStatusChange: (
    enquiry: { id: string; [key: string]: unknown },
    status: string
  ) => void;
  onPriorityChange: (
    enquiry: { id: string; [key: string]: unknown },
    priority: string
  ) => void;
  onAssignmentChange: (
    enquiry: { id: string; [key: string]: unknown },
    assignedTo: string | null
  ) => void;
  onAddNote: (
    enquiry: { id: string; [key: string]: unknown },
    note: string
  ) => void;
  adminId: string;
  adminName: string;
  enquiryEmail: string;
}

const STATUS_COLORS: Record<string, string> = {
  new: "bg-brand-100 text-brand-700 dark:bg-brand-950/20 dark:text-brand-400",
  reviewing: "bg-warning-100 text-warning-700 dark:bg-warning-900/20 dark:text-warning-400",
  contacted: "bg-accent-100 text-accent-700 dark:bg-accent-900/20 dark:text-accent-400",
  qualified: "bg-sage-100 text-sage-700 dark:bg-sage-900/20 dark:text-sage-400",
  converted: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400",
  spam: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800/20 dark:text-neutral-400",
  archived: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800/20 dark:text-neutral-400",
};

const STATUS_LABELS: Record<string, string> = {
  new: "New",
  reviewing: "Reviewing",
  contacted: "Contacted",
  qualified: "Qualified",
  converted: "Converted",
  spam: "Spam",
  archived: "Archived",
};

const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800/20 dark:text-neutral-400",
  normal: "bg-brand-100 text-brand-700 dark:bg-brand-950/20 dark:text-brand-400",
  high: "bg-warning-100 text-warning-700 dark:bg-warning-900/20 dark:text-warning-400",
  urgent: "bg-error-100 text-error-700 dark:bg-error-900/20 dark:text-error-400",
};

const PRIORITY_LABELS: Record<string, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
};

const availableStatuses: string[] = [
  "new",
  "reviewing",
  "contacted",
  "qualified",
  "converted",
  "spam",
  "archived",
];

const availablePriorities: string[] = ["low", "normal", "high", "urgent"];

export function EnquiryDetailModal({
  enquiry,
  type,
  staff,
  onClose,
  onStatusChange,
  onPriorityChange,
  onAssignmentChange,
  onAddNote,
  adminId,
  adminName,
  enquiryEmail,
}: EnquiryDetailModalProps) {
  const [noteText, setNoteText] = React.useState("");
  const [activeTab, setActiveTab] = React.useState<"details" | "emails" | "timeline" | "tasks">("details");
  const [taskModalOpen, setTaskModalOpen] = React.useState(false);

  const isInfluencer = type === "influencer";
  const isBrand = type === "brand";
  const isGeneral = type === "general";
  const e = enquiry as any;

  return (
    <>
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-xl dark:border-neutral-800" onClick={(evt) => evt.stopPropagation()}>
        <div className="flex items-center justify-between mb-6 sticky top-0 bg-surface dark:bg-neutral-800 pb-4 z-10">
          <div>
            <h2 className="text-lg font-semibold text-text-primary">
              {isInfluencer ? "Influencer" : isBrand ? "Brand" : "General"} Enquiry Detail
            </h2>
            <p className="text-sm text-text-secondary">
              {isGeneral ? e.fullName : isInfluencer ? e.name : e.company_name} • {e.email}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "details" | "emails" | "timeline" | "tasks")} className="mt-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="emails">Emails</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-6 pt-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left: Details */}
              <div className="lg:col-span-2 space-y-6">
                {/* Basic Info */}
                <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
                  <h3 className="text-sm font-semibold text-text-primary mb-4">Contact Information</h3>
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Name</dt>
                      <dd className="text-text-primary mt-1">{isGeneral ? e.name : isInfluencer ? e.name : e.contact_name}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Email</dt>
                      <dd className="text-text-primary mt-1">
                        <a href={`mailto:${e.email}`} className="underline hover:text-brand-600">{e.email}</a>
                      </dd>
                    </div>
                    {isGeneral && (
                      <>
                        {e.company && (
                          <div>
                            <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Company</dt>
                            <dd className="text-text-primary mt-1">{e.company}</dd>
                          </div>
                        )}
                        {e.website && (
                          <div>
                            <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Website</dt>
                            <dd className="text-text-primary mt-1">
                              <a href={e.website} target="_blank" rel="noopener noreferrer" className="underline hover:text-brand-600">
                                {e.website}
                              </a>
                            </dd>
                          </div>
                        )}
                        {e.subject && (
                          <div>
                            <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Subject</dt>
                            <dd className="text-text-primary mt-1">
                              <Badge variant="secondary">{e.subject.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}</Badge>
                            </dd>
                          </div>
                        )}
                        {e.how_did_you_hear && (
                          <div>
                            <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">How Did You Hear</dt>
                            <dd className="text-text-primary mt-1">{e.how_did_you_hear.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}</dd>
                          </div>
                        )}
                        {e.preferred_contact && (
                          <div>
                            <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Preferred Contact</dt>
                            <dd className="text-text-primary mt-1">{e.preferred_contact === 'either' ? 'Either' : e.preferred_contact.charAt(0).toUpperCase() + e.preferred_contact.slice(1)}</dd>
                          </div>
                        )}
                        {e.best_time && (
                          <div>
                            <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Best Time to Contact</dt>
                            <dd className="text-text-primary mt-1">{e.best_time.charAt(0).toUpperCase() + e.best_time.slice(1)}</dd>
                          </div>
                        )}
                        {e.phone && (
                          <div>
                            <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Phone</dt>
                            <dd className="text-text-primary mt-1">
                              <a href={`tel:${e.phone}`} className="underline hover:text-brand-600">{e.phone}</a>
                            </dd>
                          </div>
                        )}
                      </>
                    )}
                    {isInfluencer && (
                      <>
                        <div>
                          <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Platform</dt>
                          <dd className="text-text-primary mt-1">{e.platform}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Profile Link</dt>
                          <dd className="text-text-primary mt-1">
                            <a href={e.profile_link} target="_blank" rel="noopener noreferrer" className="underline hover:text-brand-600 truncate block max-w-xs">
                              {e.profile_link}
                            </a>
                          </dd>
                        </div>
                        {e.other_links && (
                          <div>
                            <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Other Links</dt>
                            <dd className="text-text-primary mt-1">
                              <a href={e.other_links} target="_blank" rel="noopener noreferrer" className="underline hover:text-brand-600 truncate block max-w-xs">
                                {e.other_links}
                              </a>
                            </dd>
                          </div>
                        )}
                        <div>
                          <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Niche</dt>
                          <dd className="text-text-primary mt-1">{e.niche}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Audience Size</dt>
                          <dd className="text-text-primary mt-1">{e.audience_size ?? "—"}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Country</dt>
                          <dd className="text-text-primary mt-1">{e.country ?? "—"}</dd>
                        </div>
                      </>
                    )}
                    {!isInfluencer && !isGeneral && (
                      <>
                        <div>
                          <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Company</dt>
                          <dd className="text-text-primary mt-1">{e.company_name}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Website</dt>
                          <dd className="text-text-primary mt-1">
                            {e.website ? (
                              <a href={e.website} target="_blank" rel="noopener noreferrer" className="underline hover:text-brand-600">
                                {e.website}
                              </a>
                            ) : (
                              "—"
                            )}
                          </dd>
                        </div>
                        {e.phone && (
                          <div>
                            <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Phone</dt>
                            <dd className="text-text-primary mt-1">
                              <a href={`tel:${e.phone}`} className="underline hover:text-brand-600">{e.phone}</a>
                            </dd>
                          </div>
                        )}
                        <div>
                          <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Industry</dt>
                          <dd className="text-text-primary mt-1">{e.industry ?? "—"}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Monthly Budget</dt>
                          <dd className="text-text-primary mt-1">{e.monthly_budget ?? "—"}</dd>
                        </div>
                        <div>
                          <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Country</dt>
                          <dd className="text-text-primary mt-1">{e.country ?? "—"}</dd>
                        </div>
                        {e.how_did_you_hear && (
                          <div>
                            <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">How Did You Hear</dt>
                            <dd className="text-text-primary mt-1">{e.how_did_you_hear}</dd>
                          </div>
                        )}
                      </>
                    )}
                  </dl>
                </div>

                {/* Message */}
                <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
                  <h3 className="text-sm font-semibold text-text-primary mb-3">Message</h3>
                  <div className="prose prose-sm dark:prose-invert max-w-none text-text-secondary whitespace-pre-wrap">
                    {isGeneral ? e.message : e.about ?? e.message ?? ""}
                  </div>
                </div>

                {/* About (Influencer) */}
                {isInfluencer && e.about && (
                  <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
                    <h3 className="text-sm font-semibold text-text-primary mb-3">About</h3>
                    <p className="text-text-secondary whitespace-pre-wrap">{e.about}</p>
                  </div>
                )}

                {/* Campaign Goals (Brand only) */}
                {!isInfluencer && !isGeneral && e.campaign_goals && (
                  <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
                    <h3 className="text-sm font-semibold text-text-primary mb-3">Campaign Goals</h3>
                    <p className="text-text-secondary whitespace-pre-wrap">{e.campaign_goals}</p>
                  </div>
                )}

                {/* Notes */}
                <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-text-primary">Notes</h3>
                    <form
                      onSubmit={(ev) => {
                        ev.preventDefault();
                        if (noteText.trim()) {
                          onAddNote(e, noteText.trim());
                          setNoteText("");
                        }
                      }}
                      className="flex gap-2"
                    >
                      <Input
                        type="text"
                        value={noteText}
                        onChange={(ev) => setNoteText(ev.target.value)}
                        placeholder="Add a note…"
                        className="flex-1 bg-input"
                      />
                      <Button type="submit" size="sm">Add</Button>
                    </form>
                  </div>
                  {e.notes && e.notes.length > 0 ? (
                    <div className="space-y-3">
                      {e.notes
                        .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                        .map((note: any) => (
                          <div
                            key={note.id}
                            className="rounded-xl border border-border-subtle bg-neutral-50/50 dark:bg-neutral-800/30 p-4 dark:border-neutral-800"
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400 font-semibold text-xs">
                                {note.admin_name.charAt(0).toUpperCase()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 text-xs text-text-tertiary mb-1">
                                  <span className="font-medium text-text-secondary">{note.admin_name}</span>
                                  <span>{new Date(note.created_at).toLocaleString()}</span>
                                </div>
                                <p className="text-sm text-text-secondary">{note.note}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <p className="text-text-tertiary text-sm text-center py-4">No notes yet</p>
                  )}
                </div>
              </div>

              {/* Right: Actions */}
              <div className="lg:col-span-1 space-y-6">
                {/* Status */}
                  <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
                    <h3 className="text-sm font-semibold text-text-primary mb-4">Status</h3>
                    <div className="space-y-2">
                      {availableStatuses.map((status) => (
                        <button
                          key={status}
                          onClick={() => onStatusChange(e, status)}
                          className={cn(
                            "w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                            e.status === status
                              ? `${STATUS_COLORS[status]} shadow-sm`
                              : "text-text-secondary hover:text-text-primary hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span>{STATUS_LABELS[status]}</span>
                            {e.status === status && <span className="text-xs opacity-75">Current</span>}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Priority */}
                  <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
                    <h3 className="text-sm font-semibold text-text-primary mb-4">Priority</h3>
                    <div className="space-y-2">
                      {availablePriorities.map((priority) => (
                        <button
                          key={priority}
                          onClick={() => onPriorityChange(e, priority)}
                          className={cn(
                            "w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                            e.priority === priority
                              ? `${PRIORITY_COLORS[priority]} shadow-sm`
                              : "text-text-secondary hover:text-text-primary hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span>{PRIORITY_LABELS[priority]}</span>
                            {e.priority === priority && <span className="text-xs opacity-75">Current</span>}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Assignment */}
                  <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
                    <h3 className="text-sm font-semibold text-text-primary mb-4">Assignment</h3>
                    <select
                      value={e.assigned_to ?? ""}
                      onChange={(ev) => onAssignmentChange(e, ev.target.value || null)}
                      className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500"
                    >
                      <option value="">Unassigned</option>
                      {staff.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.full_name} ({s.email})
                        </option>
                      ))}
                    </select>
                    {e.assigned_name && (
                      <p className="text-xs text-text-tertiary mt-2">Currently assigned to: {e.assigned_name}</p>
                    )}
                  </div>
                </div>
            </div>

            {/* Metadata */}
            <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
              <h3 className="text-sm font-semibold text-text-primary mb-4">Metadata</h3>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Received</dt>
                  <dd className="text-text-primary mt-1">{new Date(isGeneral ? e.createdAt : e.created_at).toLocaleString()}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Last Updated</dt>
                  <dd className="text-text-primary mt-1">{new Date(e.updated_at ?? (isGeneral ? e.createdAt : e.created_at)).toLocaleString()}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Enquiry ID</dt>
                  <dd className="text-text-primary mt-1 font-mono text-xs">{e.id}</dd>
                </div>
              </dl>
            </div>
          </TabsContent>

          <TabsContent value="emails" className="pt-4">
            <EmailLogList
              enquiryType={type}
              enquiryId={e.id}
              adminId={adminId}
              adminName={adminName}
              enquiryEmail={enquiryEmail}
            />
          </TabsContent>

          <TabsContent value="timeline" className="pt-4">
            <ActivityTimeline
              enquiryType={type}
              enquiryId={e.id}
              adminId={adminId}
              adminName={adminName}
            />
          </TabsContent>

          <TabsContent value="tasks" className="pt-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-text-primary">Tasks ({e.taskCount ?? 0})</h3>
              <Button
                size="sm"
                onClick={() => setTaskModalOpen(true)}
                className="gap-2"
              >
                <PlusIcon className="h-3.5 w-3.5" />
                New Task
              </Button>
            </div>
            <TaskList
              relatedType={type}
              relatedId={e.id}
              adminId={adminId}
              adminName={adminName}
              onChange={() => {}}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>

    {/* Assign Task Modal */}
    {taskModalOpen && (
      <AssignTaskModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        relatedType={type}
        relatedId={e.id}
        adminId={adminId}
        adminName={adminName}
      />
    )}
    </>
  );
}
