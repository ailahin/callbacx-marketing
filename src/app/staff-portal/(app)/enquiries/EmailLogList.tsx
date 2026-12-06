"use client";

import * as React from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import {
  MailIcon,
  SendIcon,
  EyeIcon,
  ExternalLinkIcon,
  AlertCircleIcon,
  CheckCircleIcon,
  ClockIcon,
} from "lucide-react";

interface EmailLog {
  id: string;
  direction: "outbound" | "inbound";
  to_email: string;
  from_email: string;
  subject: string;
  template_key: string | null;
  sent_by_name: string | null;
  sent_at: string | null;
  status: "pending" | "sent" | "delivered" | "opened" | "clicked" | "bounced" | "failed";
  provider_message_id: string | null;
  error_message: string | null;
  created_at: string;
}

interface EmailLogListProps {
  enquiryType: "influencer" | "brand" | "general";
  enquiryId: string;
  adminId: string;
  adminName: string;
  enquiryEmail: string;
}

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-warning-100 text-warning-700 dark:bg-warning-900/20 dark:text-warning-400",
  sent: "bg-brand-100 text-brand-700 dark:bg-brand-950/20 dark:text-brand-400",
  delivered: "bg-sage-100 text-sage-700 dark:bg-sage-900/20 dark:text-sage-400",
  opened: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400",
  clicked: "bg-accent-100 text-accent-700 dark:bg-accent-900/20 dark:text-accent-400",
  bounced: "bg-error-100 text-error-700 dark:bg-error-900/20 dark:text-error-400",
  failed: "bg-error-100 text-error-700 dark:bg-error-900/20 dark:text-error-400",
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  sent: "Sent",
  delivered: "Delivered",
  opened: "Opened",
  clicked: "Clicked",
  bounced: "Bounced",
  failed: "Failed",
};

const STATUS_ICONS: Record<string, React.ReactNode> = {
  pending: <ClockIcon className="h-3.5 w-3.5" />,
  sent: <SendIcon className="h-3.5 w-3.5" />,
  delivered: <CheckCircleIcon className="h-3.5 w-3.5" />,
  opened: <EyeIcon className="h-3.5 w-3.5" />,
  clicked: <ExternalLinkIcon className="h-3.5 w-3.5" />,
  bounced: <AlertCircleIcon className="h-3.5 w-3.5" />,
  failed: <AlertCircleIcon className="h-3.5 w-3.5" />,
};

export function EmailLogList({
  enquiryType,
  enquiryId,
  adminId,
  adminName,
  enquiryEmail,
}: EmailLogListProps) {
  const [logs, setLogs] = React.useState<EmailLog[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [composeOpen, setComposeOpen] = React.useState(false);

  React.useEffect(() => {
    loadLogs();
  }, [enquiryType, enquiryId]);

  async function loadLogs() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/enquiry-emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enquiry_type: enquiryType, enquiry_id: enquiryId, limit: 50 }),
      });
      if (!res.ok) throw new Error("Failed to load emails");
      const data = await res.json();
      setLogs(data.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load emails");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-2 text-text-secondary">
          <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Loading emails…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400">
        {error}
        <Button variant="outline" size="sm" onClick={loadLogs} className="mt-3">Retry</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header with Compose button */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-text-primary">Email History ({logs.length})</h3>
        <Button size="sm" onClick={() => setComposeOpen(true)} className="gap-2">
          <MailIcon className="h-4 w-4" />
          Compose Email
        </Button>
      </div>

      {/* Email List */}
      {logs.length === 0 ? (
        <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-8 text-center dark:border-neutral-800">
          <MailIcon className="h-12 w-12 mx-auto text-text-tertiary mb-3" />
          <p className="text-text-secondary">No emails sent or received yet</p>
          <Button size="sm" onClick={() => setComposeOpen(true)} className="mt-3">
            Send First Email
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {logs.map((log) => (
            <div
              key={log.id}
              className="rounded-xl border border-border-subtle bg-surface dark:bg-neutral-800 p-4 dark:border-neutral-800 hover:border-border-strong transition-colors"
            >
              <div className="flex items-start gap-4">
                {/* Status */}
                <div className="flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: STATUS_COLORS[log.status]?.replace("bg-", "bg-").replace("text-", "").replace("dark:", "") }}>
                  {STATUS_ICONS[log.status]}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className={cn(STATUS_COLORS[log.status], "text-xs")}>
                      {STATUS_LABELS[log.status]}
                    </Badge>
                    {log.template_key && log.template_key !== "custom" && (
                      <Badge variant="outline" className="text-xs">
                        {log.template_key}
                      </Badge>
                    )}
                    {log.direction === "inbound" && (
                      <Badge variant="outline" className="text-xs text-accent-600 border-accent-200">
                        Inbound
                      </Badge>
                    )}
                  </div>

                  <div className="mt-2 flex flex-wrap gap-4 text-sm text-text-secondary">
                    <span><strong>To:</strong> {log.to_email}</span>
                    <span><strong>From:</strong> {log.from_email}</span>
                    {log.sent_at && <span><strong>Sent:</strong> {new Date(log.sent_at).toLocaleString()}</span>}
                    {log.sent_by_name && <span><strong>By:</strong> {log.sent_by_name}</span>}
                  </div>

                  <p className="mt-2 text-text-primary font-medium truncate">{log.subject}</p>

                  {log.error_message && (
                    <div className="mt-2 p-2 rounded bg-error-50 dark:bg-error-900/20 border border-error-200">
                      <p className="text-xs text-error-600 dark:text-error-400">{log.error_message}</p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex-shrink-0 flex flex-col gap-1">
                  <Button size="sm" variant="ghost" className="justify-start gap-1" onClick={(e) => {
                    e.stopPropagation();
                    if (navigator.clipboard) {
                      navigator.clipboard.writeText(log.subject);
                    }
                  }}>
                    Copy Subject
                  </Button>
                  {log.provider_message_id && (
                    <Button size="sm" variant="ghost" className="justify-start gap-1">
                      <ExternalLinkIcon className="h-3.5 w-3.5" />
                      Provider
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Compose Email Modal */}
      {composeOpen && (
        <ComposeEmailModal
          enquiryType={enquiryType}
          enquiryId={enquiryId}
          enquiryEmail={enquiryEmail}
          adminId={adminId}
          adminName={adminName}
          onClose={() => setComposeOpen(false)}
          onSent={loadLogs}
        />
      )}
    </div>
  );
}

interface ComposeEmailModalProps {
  enquiryType: "influencer" | "brand" | "general";
  enquiryId: string;
  enquiryEmail: string;
  adminId: string;
  adminName: string;
  onClose: () => void;
  onSent: () => void;
}

function ComposeEmailModal({ enquiryType, enquiryId, enquiryEmail, adminId, adminName, onClose, onSent }: ComposeEmailModalProps) {
  const [mode, setMode] = React.useState<"template" | "custom">("template");
  const [selectedTemplate, setSelectedTemplate] = React.useState<string>("welcome");
  const [subject, setSubject] = React.useState("");
  const [bodyHtml, setBodyHtml] = React.useState("");
  const [bodyText, setBodyText] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [templates, setTemplates] = React.useState<Array<{key: string; name: string; description: string}>>([]);

  async function loadTemplates() {
    try {
      const res = await fetch("/api/email-templates");
      if (res.ok) {
        const data = await res.json();
        setTemplates(data.templates ?? []);
      }
    } catch {}
  }

  React.useEffect(() => {
    loadTemplates();
  }, []);

  async function applyTemplate(templateKey: string) {
    try {
      const res = await fetch("/api/email-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ template_key: templateKey, enquiry_id: enquiryId, enquiry_type: enquiryType, admin_name: adminName }),
      });
      if (res.ok) {
        const data = await res.json();
        setSubject(data.subject);
        setBodyHtml(data.bodyHtml);
        setBodyText(data.bodyText);
      }
    } catch {}
  }

  React.useEffect(() => {
    if (mode === "template" && selectedTemplate) {
      applyTemplate(selectedTemplate);
    }
  }, [mode, selectedTemplate]);

  async function handleSend() {
    if (!subject.trim() || !bodyHtml.trim()) {
      setError("Subject and body are required");
      return;
    }
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/enquiry-emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send",
          enquiry_type: enquiryType,
          enquiry_id: enquiryId,
          to_email: enquiryEmail,
          subject,
          body_text: bodyText,
          body_html: bodyHtml,
          template_key: mode === "template" ? selectedTemplate : "custom",
          admin_id: adminId,
          admin_name: adminName,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send");
      onSent();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send email");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-xl dark:border-neutral-800" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-border-subtle p-4 sticky top-0 bg-surface dark:bg-neutral-800 z-10 rounded-t-2xl">
          <h2 className="text-lg font-semibold text-text-primary">Compose Email</h2>
          <button onClick={onClose} className="p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Mode Selector */}
          <div className="flex gap-2">
            <button
              onClick={() => setMode("template")}
              className={cn("px-3 py-2 rounded-lg text-sm font-medium transition-colors", mode === "template" ? "bg-brand-100 text-brand-700 dark:bg-brand-950/20 dark:text-brand-400" : "text-text-secondary hover:text-text-primary hover:bg-neutral-50 dark:hover:bg-neutral-800/50")}
            >
              Use Template
            </button>
            <button
              onClick={() => setMode("custom")}
              className={cn("px-3 py-2 rounded-lg text-sm font-medium transition-colors", mode === "custom" ? "bg-brand-100 text-brand-700 dark:bg-brand-950/20 dark:text-brand-400" : "text-text-secondary hover:text-text-primary hover:bg-neutral-50 dark:hover:bg-neutral-800/50")}
            >
              Write Custom
            </button>
          </div>

          {mode === "template" && (
            <div>
              <label className="block text-xs font-medium text-text-tertiary mb-2">Select Template</label>
              <select
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value)}
                className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm"
              >
                {templates.map((t) => (
                  <option key={t.key} value={t.key}>{t.name}</option>
                ))}
              </select>
              <p className="text-xs text-text-tertiary mt-1">{`Variables like {{name}}, {{company}}, {{enquiry_id}} will be auto-filled`}</p>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-text-tertiary mb-2">To</label>
            <input
              value={enquiryEmail}
              readOnly
              className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm text-text-secondary"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-tertiary mb-2">Subject</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Email subject"
              className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-text-tertiary mb-2">Body (HTML)</label>
            <textarea
              value={bodyHtml}
              onChange={(e) => setBodyHtml(e.target.value)}
              rows={15}
              className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm font-mono text-xs"
              placeholder="HTML email body..."
            />
          </div>

          {error && (
            <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-3 text-error-700 dark:text-error-400 text-sm">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-4 border-t border-border-subtle">
            <Button variant="ghost" onClick={onClose} disabled={sending}>Cancel</Button>
            <Button onClick={handleSend} disabled={sending} className="gap-2">
              {sending ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" /></svg>
                  Sending…
                </>
              ) : (
                <>
                  <SendIcon className="h-4 w-4" />
                  Send Email
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}