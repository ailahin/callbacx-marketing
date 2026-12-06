"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { cn } from "@/lib/utils";
import { updateContact, type Contact } from "@/app/staff-portal/(app)/contacts/action";

const OUTREACH_CONFIG: Record<string, { label: string; variant: "default" | "success" | "warning" | "error" | "info"; color: string }> = {
  not_contacted: { label: "Not Contacted", variant: "default", color: "text-neutral-500 dark:text-neutral-400 border-neutral-300 dark:border-neutral-600" },
  contacted: { label: "Contacted", variant: "info", color: "text-blue-600 dark:text-blue-400 border-blue-200/50 dark:border-blue-800/30" },
  replied: { label: "Replied", variant: "success", color: "text-green-600 dark:text-green-400 border-green-200/50 dark:border-green-800/30" },
  meeting_booked: { label: "Meeting", variant: "warning", color: "text-orange-600 dark:text-orange-400 border-orange-200/50 dark:border-orange-800/30" },
  deal_closed: { label: "Deal Closed", variant: "success", color: "text-emerald-600 dark:text-emerald-400 border-emerald-200/50 dark:border-emerald-800/30" },
  not_interested: { label: "Not Interested", variant: "error", color: "text-rose-600 dark:text-rose-400 border-rose-200/50 dark:border-rose-800/30" },
};

interface ContactStatusChipProps {
  contact: Contact;
  adminId: string;
  adminName: string;
  onChange?: () => void;
  size?: "sm" | "md";
}

export function ContactStatusChip({
  contact,
  adminId,
  adminName,
  onChange,
  size = "sm",
}: ContactStatusChipProps) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [status, setStatus] = React.useState(contact.outreach_status ?? "not_contacted");

  const config = OUTREACH_CONFIG[contact.outreach_status ?? "not_contacted"] ?? OUTREACH_CONFIG.not_contacted;

  const handleSave = async () => {
    if (status === contact.outreach_status) {
      setIsEditing(false);
      return;
    }
    try {
      const result = await updateContact(
        { id: contact.id, outreach_status: status },
        adminId,
        adminName
      );
      if (result.error) throw new Error(result.error);
      setIsEditing(false);
      onChange?.();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update status");
    }
  };

  const handleCancel = () => {
    setStatus(contact.outreach_status ?? "not_contacted");
    setIsEditing(false);
  };

  return (
    <div className="flex items-center gap-2">
      {isEditing ? (
        <div className="flex items-center gap-2">
          <Select
            value={status}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatus(e.target.value as any)}
            options={[
              { value: "not_contacted", label: "Not Contacted" },
              { value: "contacted", label: "Contacted" },
              { value: "replied", label: "Replied" },
              { value: "meeting_booked", label: "Meeting Booked" },
              { value: "deal_closed", label: "Deal Closed" },
              { value: "not_interested", label: "Not Interested" },
            ]}
            className="w-40 text-xs bg-input"
          />
          <div className="flex gap-1">
            <Button
              size="icon-sm"
              variant="default"
              onClick={handleSave}
              className="h-7 w-7 p-0"
            >
              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={handleCancel}
              className="h-7 w-7 p-0"
            >
              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-1 cursor-pointer group" onClick={() => setIsEditing(true)}>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium border transition-colors",
              config.color,
              group && "hover:bg-neutral-100 dark:hover:bg-neutral-800/50"
            )}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: getStatusColor(contact.outreach_status) }} />
            {config.label}
          </span>
          <Button
            size="icon-sm"
            variant="ghost"
            className="text-text-tertiary hover:text-brand-600 dark:hover:text-brand-400 p-1"
            onClick={(e) => {
              e.stopPropagation();
              setIsEditing(true);
            }}
            aria-label="Edit status"
          >
            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </Button>
        </div>
      )}
    </div>
  );
}

function getStatusColor(status: string | null): string {
  const colors: Record<string, string> = {
    not_contacted: "#9ca3af",
    contacted: "#3b82f6",
    replied: "#10b981",
    meeting_booked: "#f59e0b",
    deal_closed: "#059669",
    not_interested: "#ef4444",
  };
  return colors[status ?? "not_contacted"] ?? "#9ca3af";
}
