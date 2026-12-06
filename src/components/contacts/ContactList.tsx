"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import {
  listContacts,
  deleteContact,
  batchUpdateOutreachStatus,
  markContactContacted,
  getContactCompanies,
  getEmailedContacts,
  getFollowUpDueContacts,
  getAtRiskContacts,
  type Contact,
} from "@/app/staff-portal/(app)/contacts/action";
import { ContactCard } from "./ContactCard";
import {
  SearchIcon,
  ClockIcon,
  AlertCircleIcon,
  RefreshCwIcon,
  MailIcon,
  BuildingIcon,
  FilterIcon,
  UserIcon,
  PlusIcon,
  XIcon,
  TagIcon,
  CheckCircle2Icon,
  Trash2Icon,
  UsersIcon,
  AlertTriangleIcon,
} from "lucide-react";
import { ContactModal } from "./ContactModal";
import { ContactTypeTab } from "./ContactTypeTab";

interface ContactListProps {
  /** Admin id for audit logging on mutations */
  adminId?: string;
  /** Admin name for audit logging on mutations */
  adminName?: string;
  /** Callback when a contact is created/updated/deleted */
  onChange?: () => void;
  /** Show compact card variant */
  compact?: boolean;
  /** Initial contact type tab */
  defaultType?: "brand" | "influencer";
}

const TAG_FILTERS = [
  { value: "all", label: "All Tags" },
  { value: "VIP", label: "VIP" },
  { value: "Follow-up", label: "Follow-up" },
  { value: "Brand", label: "Brand" },
  { value: "Prospect", label: "Prospect" },
  { value: "Client", label: "Client" },
];

const OUTREACH_FILTERS = [
  { value: "all", label: "All Status" },
  { value: "not_contacted", label: "Not Contacted" },
  { value: "contacted", label: "Contacted" },
  { value: "replied", label: "Replied" },
  { value: "meeting_booked", label: "Meeting" },
  { value: "deal_closed", label: "Deal Closed" },
  { value: "not_interested", label: "Not Interested" },
];

const BULK_ACTIONS: Array<{
  value: "outreach" | "delete" | "addTag" | "removeTag";
  label: string;
  icon: React.ElementType;
  color: "default" | "success" | "error" | "outline";
}> = [
  { value: "outreach", label: "Update Outreach Status", icon: AlertTriangleIcon, color: "outline" },
  { value: "delete", label: "Delete Selected", icon: Trash2Icon, color: "error" },
  { value: "addTag", label: "Add Tag", icon: TagIcon, color: "outline" },
  { value: "removeTag", label: "Remove Tag", icon: TagIcon, color: "outline" },
];

export function ContactList({
  adminId,
  adminName,
  onChange,
  compact = false,
  defaultType = "brand",
}: ContactListProps) {
  const [contacts, setContacts] = React.useState<Contact[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [companyFilter, setCompanyFilter] = React.useState<string | "all">("all");
  const [tagFilter, setTagFilter] = React.useState<string | "all">("all");
  const [outreachFilter, setOutreachFilter] = React.useState<string | "all">("all");
  const [companies, setCompanies] = React.useState<Array<{ value: string; label: string }>>([]);
  const [refreshKey, setRefreshKey] = React.useState(0);
  const [contactType, setContactType] = React.useState<"brand" | "influencer">(defaultType);
  const [viewMode, setViewMode] = React.useState<"all" | "followup" | "atrisk" | "emailed">("all");

  // Bulk selection state
  const [selectedContactIds, setSelectedContactIds] = React.useState<Set<string>>(new Set());
  const [bulkAction, setBulkAction] = React.useState<BULK_ACTIONS[number]["value"] | null>(null);
  const [bulkOutreachStatus, setBulkOutreachStatus] = React.useState<string>("");
  const [bulkTag, setBulkTag] = React.useState("");

  // Modal state
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editContact, setEditContact] = React.useState<Contact | null>(null);

  // Stats
  const [followUpCount, setFollowUpCount] = React.useState(0);
  const [atRiskCount, setAtRiskCount] = React.useState(0);

  const isAllSelected = contacts.length > 0 && contacts.every((c) => selectedContactIds.has(c.id));
  const isSomeSelected = selectedContactIds.size > 0;
  const selectedContacts = contacts.filter((c) => selectedContactIds.has(c.id));

  const loadContacts = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listContacts({
        search: searchQuery || undefined,
        company: companyFilter === "all" ? undefined : companyFilter,
        contact_type: contactType,
        outreach_status: outreachFilter === "all" ? undefined : outreachFilter,
        tags: tagFilter === "all" ? undefined : [tagFilter],
        limit: 100,
        offset: 0,
      });

      if (result.error) throw new Error(result.error);

      let data = result.data;
      // Apply tag filter client-side (overlaps already done server-side)
      if (tagFilter !== "all") {
        data = data.filter((c) => c.tags.includes(tagFilter));
      }

      // Apply view mode filter
      if (viewMode === "followup") {
        data = data.filter((c) => c.next_follow_up_at && new Date(c.next_follow_up_at) <= new Date());
      } else if (viewMode === "atrisk") {
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        data = data.filter(
          (c) =>
            (!c.last_contacted_at || new Date(c.last_contacted_at) < sevenDaysAgo) &&
            c.outreach_status !== "deal_closed" &&
            c.outreach_status !== "not_interested"
        );
      } else if (viewMode === "emailed") {
        data = data.filter((c) => c.email_count > 0);
      }

      setContacts(data);
      setSelectedContactIds((prev) => {
        const next = new Set(prev);
        data.forEach((c) => {
          if (!next.has(c.id)) next.delete(c.id);
        });
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load contacts");
    } finally {
      setLoading(false);
    }
  }, [
    contactType,
    searchQuery,
    companyFilter,
    tagFilter,
    outreachFilter,
    viewMode,
    refreshKey,
  ]);

  const loadStats = React.useCallback(async () => {
    try {
      const [followUpResult, atRiskResult] = await Promise.all([
        getFollowUpDueContacts(),
        getAtRiskContacts(),
      ]);
      if (!followUpResult.error) setFollowUpCount(followUpResult.data.length);
      if (!atRiskResult.error) setAtRiskCount(atRiskResult.data.length);
    } catch {
      // Silently fail
    }
  }, []);

  const loadCompanies = React.useCallback(async () => {
    try {
      const result = await getContactCompanies();
      if (!result.error) {
        setCompanies(result.data);
      }
    } catch {
      // Silently fail
    }
  }, []);

  React.useEffect(() => {
    loadContacts();
    loadStats();
    loadCompanies();
  }, [loadContacts, loadStats, loadCompanies]);

  // ---- Selection handlers ----
  const toggleSelect = (contactId: string, checked: boolean) => {
    setSelectedContactIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(contactId);
      else next.delete(contactId);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedContactIds(new Set());
    } else {
      setSelectedContactIds(new Set(contacts.map((c) => c.id)));
    }
  };

  const clearSelection = () => {
    setSelectedContactIds(new Set());
    setBulkAction(null);
  };

  // ---- Bulk action handlers ----
  const handleBulkAction = async () => {
    if (!isSomeSelected) return;
    const ids = Array.from(selectedContactIds);

    try {
      switch (bulkAction) {
        case "outreach": {
          if (!bulkOutreachStatus) {
            alert("Please select an outreach status");
            return;
          }
          const result = await batchUpdateOutreachStatus(
            { ids, outreach_status: bulkOutreachStatus },
            adminId ?? "",
            adminName ?? ""
          );
          if (result.error) throw new Error(result.error);
          break;
        }
        case "delete": {
          if (!window.confirm(`Delete ${selectedContacts.length} selected contact(s)?`)) return;
          const results = await Promise.all(
            ids.map((id) =>
              deleteContact(id, adminId ?? "", adminName ?? "")
            )
          );
          const errors = results.filter((r) => r.error);
          if (errors.length > 0) {
            alert(`Some deletions failed: ${errors[0]?.error}`);
          }
          break;
        }
        case "addTag": {
          if (!bulkTag.trim()) {
            alert("Please enter a tag");
            return;
          }
          // Tag update handled per contact via updateContact - simplified here
          alert("Tag bulk update: please edit individual contacts to add tags.");
          break;
        }
        case "removeTag": {
          if (!bulkTag.trim()) {
            alert("Please enter a tag");
            return;
          }
          alert("Tag bulk removal: please edit individual contacts to remove tags.");
          break;
        }
      }

      setRefreshKey((k) => k + 1);
      clearSelection();
      onChange?.();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Bulk action failed");
    }
  };

  const handleDelete = async (contact: Contact) => {
    if (!window.confirm(`Delete contact "${contact.name}"?`)) return;
    try {
      const result = await deleteContact(
        contact.id,
        adminId ?? "",
        adminName ?? ""
      );
      if (result.error) throw new Error(result.error);
      setRefreshKey((k) => k + 1);
      onChange?.();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete contact");
    }
  };

  const handleEdit = (contact: Contact) => {
    setEditContact(contact);
    setModalOpen(true);
  };

  const handleCreate = () => {
    setEditContact(null);
    setModalOpen(true);
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditContact(null);
  };

  const handleModalSaved = () => {
    setModalOpen(false);
    setEditContact(null);
    setRefreshKey((k) => k + 1);
    onChange?.();
  };

  const companyOptions = React.useMemo(() => {
    return [
      { value: "all", label: "All Companies" },
      ...companies.map((c) => ({ value: c.value, label: c.label })),
    ];
  }, [companies]);

  const totalEmails = React.useMemo(
    () => contacts.reduce((sum, c) => sum + c.email_count, 0),
    [contacts]
  );
  const totalCalls = React.useMemo(
    () => contacts.reduce((sum, c) => sum + c.total_calls, 0),
    [contacts]
  );
  const emailedCount = React.useMemo(
    () => contacts.filter((c) => c.email_count > 0).length,
    [contacts]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-2 text-text-secondary">
          <ClockIcon className="h-5 w-5 animate-spin" />
          <span>Loading contacts…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400 text-sm">
        {error}
        <Button variant="outline" size="sm" onClick={loadContacts} className="mt-3">
          <RefreshCwIcon className="h-3.5 w-3.5 mr-1" />
          Retry
        </Button>
      </div>
    );
  }

  const filteredContacts = contacts.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.company && c.company.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (c.decision_maker_name && c.decision_maker_name.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSearch;
  });

  // ---- Bulk Action Toolbar ----
  const bulkToolbar = (
    <Card variant="outlined" padding="sm" className="border-brand-200 dark:border-brand-800 bg-brand-50/50 dark:bg-brand-950/10 animate-in fade-in slide-in-from-top-2 duration-200">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-brand-700 dark:text-brand-400">
            {selectedContactIds.size} contact{selectedContactIds.size === 1 ? "" : "s"} selected
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={toggleSelectAll}
            className="gap-1 px-2"
          >
            {isAllSelected ? "Deselect all" : "Select all"}
          </Button>
          <Button size="sm" variant="ghost" onClick={clearSelection} className="gap-1 px-2">
            <XIcon className="h-3 w-3" /> Clear
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={bulkAction ?? ""}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setBulkAction(e.target.value as any || null)}
            options={BULK_ACTIONS.map((a) => ({ value: a.value, label: a.label }))}
            className="w-auto min-w-[160px] text-xs"
          />

          {bulkAction === "outreach" && (
            <Select
              value={bulkOutreachStatus}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setBulkOutreachStatus(e.target.value)}
              options={OUTREACH_FILTERS.filter((f) => f.value !== "all")}
              className="w-auto min-w-[130px] text-xs"
            />
          )}
          {(bulkAction === "addTag" || bulkAction === "removeTag") && (
            <Input
              value={bulkTag}
              onChange={(e) => setBulkTag(e.target.value)}
              placeholder="Tag name"
              className="w-auto min-w-[120px] text-xs bg-input"
            />
          )}

          <Button
            size="sm"
            variant="default"
            onClick={handleBulkAction}
            disabled={!isSomeSelected || !bulkAction}
            className="gap-1 font-medium"
          >
            Apply
          </Button>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="space-y-4">
      {/* Bulk Action Toolbar */}
      {isSomeSelected && bulkToolbar}

      {/* Contact Type Tabs */}
      <ContactTypeTab
        active={contactType}
        brandCount={contacts.filter((c) => c.contact_type === "brand").length}
        influencerCount={contacts.filter((c) => c.contact_type === "influencer").length}
        onChange={(type) => {
          setContactType(type);
          setViewMode("all");
          clearSelection();
        }}
      />

      {/* Daily Outreach Dashboard */}
      <div className="grid gap-3 grid-cols-1 md:grid-cols-4">
        <StatCardSmall label="Total Contacts" value={contacts.length} icon={<UserIcon />} />
        <StatCardSmall label="Due for Follow-up" value={followUpCount} icon={<ClockIcon />} variant="warning" />
        <StatCardSmall label="At Risk (7+ days)" value={atRiskCount} icon={<AlertTriangleIcon />} variant="error" />
        <StatCardSmall label="Emails Sent" value={totalEmails} icon={<MailIcon />} variant="secondary" />
        <StatCardSmall label="Calls Made" value={totalCalls} icon={<PhoneIcon />} variant="default" />
      </div>

      {/* View Mode + Filters */}
      <div className="flex flex-wrap items-center gap-3 border-b border-border-subtle pb-3">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <ViewModeButton
            active={viewMode === "all"}
            label="All"
            icon={<UserIcon />}
            onClick={() => setViewMode("all")}
          />
          <ViewModeButton
            active={viewMode === "followup"}
            label="Follow-up Today"
            icon={<ClockIcon />}
            badge={followUpCount}
            onClick={() => setViewMode("followup")}
          />
          <ViewModeButton
            active={viewMode === "atrisk"}
            label="At Risk"
            icon={<AlertTriangleIcon />}
            badge={atRiskCount}
            onClick={() => setViewMode("atrisk")}
          />
          <ViewModeButton
            active={viewMode === "emailed"}
            label="Emailed"
            icon={<MailIcon />}
            badge={emailedCount}
            onClick={() => setViewMode("emailed")}
          />
        </div>

        <div className="relative flex-1 min-w-[200px]">
          <SearchIcon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <Input
            placeholder="Search name, email, company…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select
          value={companyFilter}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            setCompanyFilter(e.target.value as string | "all")
          }
          options={companyOptions}
          className="w-[170px]"
        />

        <Select
          value={tagFilter}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            setTagFilter(e.target.value as string | "all")
          }
          options={TAG_FILTERS}
          className="w-[150px]"
        />

        <Select
          value={outreachFilter}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
            setOutreachFilter(e.target.value as string | "all")
          }
          options={OUTREACH_FILTERS}
          className="w-[150px]"
        />

        <Button size="sm" variant="outline" onClick={loadContacts} className="gap-2">
          <RefreshCwIcon className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* Contacts Grid */}
      <div
        className={cn(
          "grid gap-3",
          compact ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        )}
      >
        {filteredContacts.length === 0 && (
          <div className="col-span-full rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-8 text-center dark:border-neutral-800">
            <ClockIcon className="h-12 w-12 mx-auto text-text-tertiary mb-3" />
            <h3 className="text-sm font-medium text-text-primary mb-1">
              {viewMode === "followup" ? "No follow-ups due" : viewMode === "atrisk" ? "No at-risk contacts" : "No contacts found"}
            </h3>
            <p className="text-xs text-text-tertiary">
              {viewMode === "followup"
                ? "Everyone is up to date on follow-ups."
                : viewMode === "atrisk"
                ? "All contacts are in good standing."
                : "No contacts match your filters."}
            </p>
            {!viewMode === "all" && filteredContacts.length === 0 ? (
              <Button variant="outline" size="sm" onClick={handleCreate} className="mt-4">
                <PlusIcon className="h-3 w-3 mr-1" />
                Add First Contact
              </Button>
            ) : null}
          </div>
        )}
        {filteredContacts.map((contact) => (
          <ContactCard
            key={contact.id}
            contact={contact}
            compact={compact}
            selected={selectedContactIds.has(contact.id)}
            onSelect={toggleSelect}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onEmail={(c) => {
              markContactContacted(
                { id: contact.id, outreach_status: "contacted", channel: "email", summary: "Emailed via quick action" },
                adminId ?? "",
                adminName ?? ""
              ).then(() => {
                setRefreshKey((k) => k + 1);
                onChange?.();
              });
            }}
            onCall={(c) => {
              if (c.phone) window.location.href = `tel:${c.phone}`;
            }}
            onCopyEmail={(c) => {
              if (navigator.clipboard && c.email) navigator.clipboard.writeText(c.email);
            }}
            onCopyPhone={(c) => {
              if (navigator.clipboard && c.phone) navigator.clipboard.writeText(c.phone);
            }}
            adminId={adminId ?? ""}
            adminName={adminName ?? ""}
          />
        ))}
      </div>

      {/* Add Contact Modal */}
      {modalOpen && (
        <ContactModal
          open={modalOpen}
          onClose={handleModalClose}
          initialContact={editContact
            ? {
                id: editContact.id,
                name: editContact.name,
                email: editContact.email,
                phone: editContact.phone,
                company: editContact.company,
                job_title: editContact.job_title,
                tags: editContact.tags,
                notes: editContact.notes,
                contact_type: editContact.contact_type as "brand" | "influencer" | "general",
                outreach_status: editContact.outreach_status as any,
                company_name: editContact.company_name,
                decision_maker_name: editContact.decision_maker_name,
                industry: editContact.industry,
                budget_range: editContact.budget_range,
                company_size: editContact.company_size,
                website: editContact.website,
                partnership_type: editContact.partnership_type,
                platform: editContact.platform,
                follower_count: editContact.follower_count,
                niche: editContact.niche,
                engagement_rate: editContact.engagement_rate,
                audience_demographics: editContact.audience_demographics,
                media_kit_url: editContact.media_kit_url,
              }
            : undefined}
          adminId={adminId ?? ""}
          adminName={adminName ?? ""}
          onSuccess={handleModalSaved}
        />
      )}

      {/* Floating Add Button */}
      <Button
        onClick={handleCreate}
        className="fixed bottom-6 right-6 z-40 shadow-lg"
      >
        <PlusIcon className="h-4 w-4" />
      </Button>
    </div>
  );
}

function ViewModeButton({
  active,
  label,
  icon,
  badge,
  onClick,
}: {
  active: boolean;
  label: string;
  icon: React.ElementType;
  badge?: number;
  onClick: () => void;
}) {
  return (
    <Button
      size="sm"
      variant={active ? "default" : "outline"}
      onClick={onClick}
      className="gap-1.5 px-2 text-xs font-medium capitalize"
    >
      {icon && <icon className="h-3 w-3" />}
      {label}
      {badge !== undefined && badge > 0 && (
        <Badge variant="secondary" size="xs" className="ml-1 text-[10px]">
          {badge}
        </Badge>
      )}
    </Button>
  );
}

interface StatCardSmallProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  variant?: "default" | "primary" | "secondary" | "warning" | "error";
}

function StatCardSmall({
  label,
  value,
  icon,
  variant = "default",
}: StatCardSmallProps) {
  const variantStyles: Record<string, string> = {
    default: "bg-neutral-50 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 border-border-subtle dark:border-neutral-800",
    primary: "bg-brand-50 text-brand-700 dark:bg-brand-900/20 dark:text-brand-300 border-brand-200/50 dark:border-brand-800/30",
    secondary: "bg-accent-50 text-accent-700 dark:bg-accent-900/20 dark:text-accent-300 border-accent-200/50 dark:border-accent-800/30",
    warning: "bg-warning-50 text-warning-700 dark:bg-warning-900/20 dark:text-warning-300 border-warning-200/50 dark:border-warning-800/30",
    error: "bg-error-50 text-error-700 dark:bg-error-900/20 dark:text-error-300 border-error-200/50 dark:border-error-800/30",
  };

  return (
    <Card className={cn("p-3", variantStyles[variant])}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-text-tertiary truncate">{label}</p>
          <p className="mt-1 text-2xl font-bold text-text-primary tabular-nums">{value}</p>
        </div>
        <div className="p-2 rounded-lg bg-neutral-100 dark:bg-neutral-800/50 text-text-tertiary">
          {icon}
        </div>
      </div>
    </Card>
  );
}
