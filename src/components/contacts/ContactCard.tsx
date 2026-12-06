"use client";

import * as React from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import {
  MailIcon,
  PhoneIcon,
  BuildingIcon,
  TagIcon,
  Edit2Icon,
  Trash2Icon,
  MoreHorizontalIcon,
  UsersIcon,
} from "lucide-react";
import type { Contact } from "@/app/staff-portal/(app)/contacts/action";
import { ContactStatusChip } from "./ContactStatusChip";
import { ContactQuickActions } from "./ContactQuickActions";

interface ContactCardProps {
  contact: Contact;
  onEdit?: (contact: Contact) => void;
  onDelete?: (contact: Contact) => void;
  onEmail?: (contact: Contact) => void;
  onCall?: (contact: Contact) => void;
  onCopyEmail?: (contact: Contact) => void;
  onCopyPhone?: (contact: Contact) => void;
  compact?: boolean;
  selected?: boolean;
  onSelect?: (contactId: string, selected: boolean) => void;
  adminId: string;
  adminName: string;
}

/** Color palette for tag badges */
const TAG_COLORS = [
  "bg-brand-100 text-brand-800 border-brand-200 dark:bg-brand-900/50 dark:text-brand-300 dark:border-brand-800",
  "bg-accent-100 text-accent-800 border-accent-200 dark:bg-accent-900/50 dark:text-accent-300 dark:border-brand-800",
  "bg-success-100 text-success-800 border-success-200 dark:bg-success-900/50 dark:text-success-300 dark:border-success-800",
  "bg-warning-100 text-warning-800 border-warning-200 dark:bg-warning-900/50 dark:text-warning-300 dark:border-warning-800",
  "bg-info-100 text-info-800 border-info-200 dark:bg-info-900/50 dark:text-info-300 dark:border-info-800",
  "bg-error-100 text-error-800 border-error-200 dark:bg-error-900/50 dark:text-error-400 dark:border-error-800",
];

function tagColor(tag: string): string {
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  }
  return TAG_COLORS[Math.abs(hash) % TAG_COLORS.length];
}

interface MenuItemProps {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  variant?: "default" | "danger";
}

function MenuItem({ label, icon, onClick, variant = "default" }: MenuItemProps) {
  return (
    <Button
      onClick={onClick}
      variant="ghost"
      className={cn(
        "w-full flex items-center justify-start gap-2 px-3 py-2 text-sm text-left",
        variant === "danger"
          ? "text-text-secondary hover:text-error-600 dark:hover:text-error-400 hover:bg-error-50 dark:hover:bg-error-100"
          : "text-text-secondary hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-100/50"
      )}
    >
      {icon}
      <span>{label}</span>
    </Button>
  );
}

export function ContactCard({
  contact,
  onEdit,
  onDelete,
  onEmail,
  onCall,
  onCopyEmail,
  onCopyPhone,
  compact = false,
  selected = false,
  onSelect,
  adminId,
  adminName,
}: ContactCardProps) {
  const initials = contact.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const hasBeenEmailed = contact.email_count > 0 && !!contact.last_emailed_at;
  const [menuOpen, setMenuOpen] = React.useState(false);

  const handleCopyEmail = () => {
    setMenuOpen(false);
    if (navigator.clipboard && contact.email) {
      navigator.clipboard.writeText(contact.email);
    }
    onCopyEmail?.(contact);
  };

  const handleCopyPhone = () => {
    setMenuOpen(false);
    if (navigator.clipboard && contact.phone) {
      navigator.clipboard.writeText(contact.phone);
    }
    onCopyPhone?.(contact);
  };

  const handleCall = () => {
    setMenuOpen(false);
    if (contact.phone) {
      window.location.href = `tel:${contact.phone}`;
    }
    onCall?.(contact);
  };

  const handleMenuItem = (action: "edit" | "delete" | "email" | "call" | "copyEmail" | "copyPhone" | "close") => {
    setMenuOpen(false);
    switch (action) {
      case "edit":
        onEdit?.(contact);
        break;
      case "delete":
        onDelete?.(contact);
        break;
      case "email":
        onEmail?.(contact);
        break;
      case "call":
        handleCall();
        break;
      case "copyEmail":
        handleCopyEmail();
        break;
      case "copyPhone":
        handleCopyPhone();
        break;
      case "close":
        break;
    }
  };

  const typeIcon = contact.contact_type === "influencer" ? <UsersIcon className="h-3 w-3" /> : <BuildingIcon className="h-3 w-3" />;
  const typeLabel = contact.contact_type === "influencer" ? "Influencer" : contact.contact_type === "brand" ? "Brand" : "General";
  const typeColor = contact.contact_type === "influencer" ? "text-purple-600 dark:text-purple-400 border-purple-200/50 dark:border-purple-800/30" : "text-brand-600 dark:text-brand-400 border-brand-200/50 dark:border-brand-800/30";

  const daysSinceContact = contact.last_contacted_at
    ? Math.floor((Date.now() - new Date(contact.last_contacted_at).getTime()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <Card
      className={cn(
        compact ? "p-3" : "p-4",
        "group relative overflow-hidden border-brand-50/50 dark:border-brand-950/10",
        selected && "ring-2 ring-brand-500 dark:ring-brand-400 bg-brand-50/50 dark:bg-brand-950/5"
      )}
    >
      {/* Header row: selection + avatar + name + menu */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {/* Selection checkbox */}
          {onSelect && (
            <div className="flex-shrink-0 mt-0.5">
              <input
                type="checkbox"
                checked={selected}
                onChange={(e) => {
                  e.stopPropagation();
                  onSelect(contact.id, e.target.checked);
                }}
                className="w-4 h-4 rounded border-border-subtle text-brand-600 focus:ring-brand-500 dark:border-neutral-600 dark:bg-neutral-800 cursor-pointer"
                aria-label={`Select ${contact.name}`}
              />
            </div>
          )}

          <div className="flex items-center gap-2">
            <div className="relative flex-shrink-0">
              <div
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center font-bold shadow-sm",
                  contact.contact_type === "influencer"
                    ? "bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300"
                    : "bg-brand-100 text-brand-800 dark:bg-brand-900/50 dark:text-brand-300"
                )}
              >
                {initials}
              </div>
              {hasBeenEmailed && (
                <span className="absolute bottom-0 right-0 flex items-center justify-center w-5 h-5 rounded-full bg-success-600 text-white border-2 border-surface shadow-xs">
                  <MailIcon className="h-2.5 w-2.5" />
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-text-primary leading-tight truncate" title={contact.name}>
                {contact.name}
              </h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <Badge
                  size="xs"
                  variant="outline"
                  className={cn("text-xs", typeColor)}
                >
                  {typeIcon}
                  {typeLabel}
                </Badge>
                {daysSinceContact !== null && daysSinceContact > 7 && (
                  <Badge variant="error" size="xs" className="text-xs">
                    <span className="h-3 w-3" /> {daysSinceContact}d silent
                  </Badge>
                )}
              </div>
              {contact.job_title && (
                <p className="text-xs text-text-tertiary truncate" title={contact.job_title}>
                  {contact.job_title}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Three dots menu */}
        <div className="flex-shrink-0">
          <Button
            size="icon-sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(!menuOpen);
            }}
            className="text-text-secondary hover:text-brand-600 dark:hover:text-brand-400 hover:border-brand-300 dark:hover:border-brand-800"
            aria-label="More options"
          >
            <MoreHorizontalIcon className="h-3.5 w-3.5" />
          </Button>
          {menuOpen && (
            <div
              className={cn(
                "absolute right-0 top-12 z-20 w-48 rounded-xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-xl dark:border-neutral-800 animate-in fade-in zoom-in duration-100"
              )}
            >
              <MenuItem
                label={hasBeenEmailed ? "Mark as not contacted" : "Mark as contacted"}
                icon={<MailIcon className="h-4 w-4" />}
                onClick={() => handleMenuItem("email")}
              />
              {contact.phone && (
                <MenuItem label="Call" icon={<PhoneIcon className="h-4 w-4" />} onClick={() => handleMenuItem("call")} />
              )}
              <MenuItem label="Copy email" icon={<CopyIcon className="h-4 w-4" />} onClick={() => handleMenuItem("copyEmail")} />
              {contact.phone && (
                <MenuItem label="Copy phone" icon={<CopyIcon className="h-4 w-4" />} onClick={() => handleMenuItem("copyPhone")} />
              )}
              <MenuItem label="Edit contact" icon={<Edit2Icon className="h-4 w-4" />} onClick={() => handleMenuItem("edit")} />
              <MenuItem label="Delete contact" icon={<Trash2Icon className="h-4 w-4" />} variant="danger" onClick={() => handleMenuItem("delete")} />
            </div>
          )}
        </div>
      </div>

      {/* Contact status chip */}
      <div className="mb-3">
        <ContactStatusChip
          contact={contact}
          adminId={adminId}
          adminName={adminName}
          size="sm"
        />
      </div>

      {/* Contact details */}
      <div className="space-y-1.5 mb-3">
        {contact.email && (
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <MailIcon className="h-4 w-4 shrink-0" />
            <span className="truncate">{contact.email}</span>
          </div>
        )}
        {contact.phone && (
          <div className="flex items-center gap-2 text-sm text-text-secondary cursor-pointer" onClick={handleCall}>
            <PhoneIcon className="h-4 w-4 shrink-0" />
            <span className="truncate hover:text-brand-600 dark:hover:text-brand-400 underline underline-offset-4">{contact.phone}</span>
          </div>
        )}
        {contact.company && (
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <BuildingIcon className="h-4 w-4 shrink-0" />
            <span className="font-medium truncate" title={contact.company}>
              {contact.company}
            </span>
          </div>
        )}
        {contact.contact_type === "influencer" && contact.platform && (
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <UsersIcon className="h-4 w-4 shrink-0" />
            <span className="font-medium truncate" title={contact.platform}>
              {contact.platform}
            </span>
            {contact.follower_count && (
              <span className="text-text-tertiary">• {contact.follower_count.toLocaleString()} followers</span>
            )}
          </div>
        )}
        {contact.contact_type === "brand" && contact.industry && (
          <div className="flex items-center gap-2 text-sm text-text-secondary">
            <BuildingIcon className="h-4 w-4 shrink-0" />
            <span className="font-medium truncate" title={contact.industry}>
              {contact.industry}
            </span>
          </div>
        )}
      </div>

      {/* Tags */}
      {contact.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {contact.tags.map((tag) => (
            <Badge
              key={tag}
              size="sm"
              variant="secondary"
              className={tagColor(tag)}
            >
              <TagIcon className="h-3 w-3 mr-1" />
              {tag}
            </Badge>
          ))}
        </div>
      )}

      {/* Quick action buttons */}
      <ContactQuickActions
        contact={{ email: contact.email, phone: contact.phone }}
        onEmail={(c) => onEmail?.(contact)}
        onCall={(c) => onCall?.(contact)}
        onCopyEmail={(c) => onCopyEmail?.(contact)}
        onCopyPhone={(c) => onCopyPhone?.(contact)}
        size="sm"
      />

      {/* Email stats footer */}
      <div className="mt-3 flex items-center justify-between pt-2 border-t border-border-subtle">
        <div className="flex items-center gap-1.5 text-xs text-text-tertiary">
          {hasBeenEmailed ? (
            <>
              <MailIcon className="h-3 w-3" />
              <span>{contact.email_count} email{contact.email_count === 1 ? "" : "s"} • {contact.total_calls} call{contact.total_calls === 1 ? "" : "s"}</span>
            </>
          ) : (
            <span>Not yet contacted</span>
          )}
        </div>
        <div className="text-xs font-medium text-text-secondary">
          {formatRelativeDate(contact.updated_at)}
        </div>
      </div>
    </Card>
  );
}

function CopyIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <rect width="16" height="13" x="8" y="8" rx="2" ry="2" strokeWidth="2" />
      <path d="M16 8v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8" strokeWidth="2" />
    </svg>
  );
}

function formatRelativeDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
