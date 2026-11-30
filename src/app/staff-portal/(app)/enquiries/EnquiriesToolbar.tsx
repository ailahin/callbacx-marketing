"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ExportButton } from "@/components/admin";
import { cn } from "@/lib/utils";

interface EnquiriesToolbarProps {
  activeTab: "influencer" | "brand" | "general";
  searchQuery: string;
  filteredStatusOptions: Array<{ value: string; label: string; count: number }>;
  priorityOptions: Array<{ value: string; label: string }>;
  statusFilter: string;
  priorityFilter: string;
  currentEnquiries: Record<string, unknown>[];
  onSearchChange: (query: string) => void;
  onSearchSubmit: () => void;
  onFilterChange: (filter: string) => void;
  onPriorityChange: (filter: string) => void;
}

export function EnquiriesToolbar({
  activeTab,
  searchQuery,
  filteredStatusOptions,
  priorityOptions,
  statusFilter,
  priorityFilter,
  currentEnquiries,
  onSearchChange,
  onSearchSubmit,
  onFilterChange,
  onPriorityChange,
}: EnquiriesToolbarProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 mb-6">
      <form onSubmit={onSearchSubmit} className="relative flex-1">
        <Search className="h-4 w-4 absolute left-3 top-3.5 text-text-tertiary" />
        <Input
          type="search"
          placeholder={`Search ${activeTab} enquiries…`}
          value={searchQuery}
          onChange={onSearchChange}
          className="pl-9 pr-3 h-9 rounded-lg border border-border-subtle bg-input text-sm"
          maxLength="100"
        />
      </form>
      <div className="flex items-center gap-2 flex-wrap">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onFilterChange("all")}
          className={cn(
            "px-3 py-2 text-sm font-medium transition-colors",
            statusFilter === "all"
              ? "bg-brand-50 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400"
              : "text-text-secondary hover:text-text-primary hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
          )}
        >
          All Status
        </Button>
        {filteredStatusOptions.map((opt) => (
          <Button
            key={opt.value}
            variant="outline"
            size="sm"
            onClick={() => onFilterChange(opt.value)}
            className={cn(
              "px-3 py-2 text-sm font-medium transition-colors",
              statusFilter === opt.value
                ? "bg-brand-50 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400"
                : "text-text-secondary hover:text-text-primary hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
            )}
          >
            {opt.label} ({opt.count})
          </Button>
        ))}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPriorityChange("all")}
          className={cn(
            "px-3 py-2 text-sm font-medium transition-colors",
            priorityFilter === "all"
              ? "bg-brand-50 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400"
              : "text-text-secondary hover:text-text-primary hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
          )}
        >
          All Priority
        </Button>
        {priorityOptions.map((opt) => (
          <Button
            key={opt.value}
            variant="outline"
            size="sm"
            onClick={() => onPriorityChange(opt.value)}
            className={cn(
              "px-3 py-2 text-sm font-medium transition-colors",
              priorityFilter === opt.value
                ? "bg-brand-50 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400"
                : "text-text-secondary hover:text-text-primary hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
            )}
          >
            {opt.label}
          </Button>
        ))}
        <ExportButton
          data={currentEnquiries.map((e) => ({
            id: e.id,
            name: activeTab === "general" ? (e as any).fullName : ("name" in e ? e.name : e.company_name),
            email: e.email,
            status: activeTab === "general" ? "new" : e.status,
            priority: activeTab === "general" ? "normal" : e.priority,
            created_at: e.created_at,
          }))}
          filename={`${activeTab}-enquiries`}
        />
      </div>
    </div>
  );
}
