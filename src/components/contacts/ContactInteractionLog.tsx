"use client";

import * as React from "react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { getContactInteractions, createContactInteraction, type ContactInteraction } from "@/app/staff-portal/(app)/contacts/action";
import {
  MailIcon,
  PhoneIcon,
  UsersIcon,
  NoteIcon,
  ClockIcon,
  PlusIcon,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";

const INTERACTION_ICONS: Record<string, React.ElementType> = {
  email: MailIcon,
  call: PhoneIcon,
  meeting: UsersIcon,
  note: NoteIcon,
};

const OUTREACH_COLORS: Record<string, string> = {
  positive: "text-green-600 dark:text-green-400",
  neutral: "text-blue-600 dark:text-blue-400",
  negative: "text-rose-600 dark:text-rose-400",
  pending: "text-neutral-500 dark:text-neutral-400",
};

interface ContactInteractionLogProps {
  contactId: string;
  adminId: string;
  adminName: string;
}

export function ContactInteractionLog({
  contactId,
  adminId,
  adminName,
}: ContactInteractionLogProps) {
  const [interactions, setInteractions] = React.useState<ContactInteraction[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [isAdding, setIsAdding] = React.useState(false);
  const [interactionType, setInteractionType] = React.useState<"email" | "call" | "meeting" | "note">("email");
  const [subject, setSubject] = React.useState("");
  const [summary, setSummary] = React.useState("");
  const [outcome, setOutcome] = React.useState<"positive" | "neutral" | "negative" | "pending">("pending");

  const loadInteractions = React.useCallback(async () => {
    setLoading(true);
    try {
      const result = await getContactInteractions(contactId);
      if (result.error) throw new Error(result.error);
      setInteractions(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load interactions");
    } finally {
      setLoading(false);
    }
  }, [contactId]);

  React.useEffect(() => {
    loadInteractions();
  }, [loadInteractions]);

  const handleAddInteraction = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await createContactInteraction(
        {
          contact_id: contactId,
          interaction_type: interactionType,
          subject: subject.trim() || undefined,
          summary: summary.trim() || undefined,
          outcome,
        },
        adminId,
        adminName
      );
      if (result.error) throw new Error(result.error);
      setIsAdding(false);
      setInteractionType("email");
      setSubject("");
      setSummary("");
      setOutcome("pending");
      setInteractions((prev) => [result.data ? { id: result.data.id, contact_id: contactId, interaction_type: interactionType, subject: subject.trim() || null, summary: summary.trim() || null, outcome, contacted_by: adminId, contacted_by_name: adminName, created_at: new Date().toISOString(), updated_at: new Date().toISOString() } as any, ...prev]);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to add interaction");
    }
  };

  const interactionIcon = INTERACTION_ICONS[interactionType];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <span className="text-text-tertiary text-sm">Loading interactions…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400 text-sm">
        {error}
      </div>
    );
  }

  return (
    <Card variant="outlined" padding="sm" className="overflow-hidden">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-semibold text-text-primary">
          Interaction Log
        </h4>
        <Button
          size="sm"
          variant="outline"
          onClick={() => setIsAdding(!isAdding)}
          className="gap-1"
        >
          {isAdding ? (
            <>
              <PlusIcon className="h-3 w-3" /> Cancel
            </>
          ) : (
            <>
              <PlusIcon className="h-3 w-3" /> Add
            </>
          )}
        </Button>
      </div>

      {isAdding && (
        <form onSubmit={handleAddInteraction} className="mb-4 space-y-3 pb-4 border-b border-border-subtle dark:border-neutral-800">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              value={interactionType}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setInteractionType(e.target.value as any)}
              options={[
                { value: "email", label: "Email" },
                { value: "call", label: "Call" },
                { value: "meeting", label: "Meeting" },
                { value: "note", label: "Note" },
              ]}
              className="bg-input"
            />
            <Input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject (optional)"
              className="bg-input"
            />
            <Select
              value={outcome}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setOutcome(e.target.value as any)}
              options={[
                { value: "pending", label: "Pending" },
                { value: "positive", label: "Positive" },
                { value: "neutral", label: "Neutral" },
                { value: "negative", label: "Negative" },
              ]}
              className="bg-input"
            />
          </div>
          <div className="mt-2">
            <label className="text-xs font-medium text-text-secondary block mb-1">Summary</label>
            <Input
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="What happened?"
              className="bg-input"
            />
          </div>
          <Button type="submit" size="sm" variant="default" className="w-auto gap-1">
            <ClockIcon className="h-3 w-3" /> Log Interaction
          </Button>
        </form>
      )}

      <div className="space-y-3">
        {interactions.length === 0 ? (
          <div className="text-center py-6 text-text-tertiary text-sm">
            <ClockIcon className="h-6 w-6 mx-auto mb-2 opacity-50" />
            <p>No interactions yet.</p>
          </div>
        ) : (
          interactions.map((interaction) => (
            <div
              key={interaction.id}
              className="flex items-start gap-3 p-3 rounded-lg border border-border-subtle dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/30"
            >
              <div className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center bg-neutral-100 dark:bg-neutral-800/50">
                <interactionIcon className="h-3.5 w-3.5 text-neutral-500 dark:text-neutral-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold text-text-primary">
                    {interaction.interaction_type.charAt(0).toUpperCase() + interaction.interaction_type.slice(1)}
                  </span>
                  {interaction.outcome && (
                    <span
                      className={cn(
                        "text-xs font-medium px-1.5 py-0.5 rounded",
                        OUTREACH_COLORS[interaction.outcome]
                      )}
                    >
                      {interaction.outcome}
                    </span>
                  )}
                </div>
                {interaction.subject && (
                  <p className="text-sm text-text-primary truncate">{interaction.subject}</p>
                )}
                {interaction.summary && (
                  <p className="text-xs text-text-secondary line-clamp-2">{interaction.summary}</p>
                )}
                <div className="flex items-center gap-2 mt-2 text-[10px] text-text-tertiary">
                  <span>{interaction.contacted_by_name ?? "Unknown"}</span>
                  <span>•</span>
                  <span>{new Date(interaction.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
