"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { UserIcon, ShieldIcon, MailIcon } from "lucide-react";

interface EnquiriesTabSelectorProps {
  activeTab: "influencer" | "brand" | "general";
  infStats: { total: number };
  brandStats: { total: number };
  genStats: { total: number };
  onTabChange: (tab: "influencer" | "brand" | "general") => void;
}

export function EnquiriesTabSelector({
  activeTab,
  infStats,
  brandStats,
  genStats,
  onTabChange,
}: EnquiriesTabSelectorProps) {
  return (
    <nav className="flex" role="tablist">
      <button
        role="tab"
        aria-selected={activeTab === "influencer"}
        onClick={() => onTabChange("influencer")}
        className={cn(
          "flex-1 px-6 py-4 text-sm font-medium border-b-2 transition-colors",
          activeTab === "influencer"
            ? "border-brand-600 text-brand-600 dark:text-brand-400"
            : "border-transparent text-text-secondary hover:text-text-primary"
        )}
      >
        <UserIcon className="h-4 w-4 inline mr-2" />
        Influencers ({infStats.total})
      </button>
      <button
        role="tab"
        aria-selected={activeTab === "brand"}
        onClick={() => onTabChange("brand")}
        className={cn(
          "flex-1 px-6 py-4 text-sm font-medium border-b-2 transition-colors",
          activeTab === "brand"
            ? "border-brand-600 text-brand-600 dark:text-brand-400"
            : "border-transparent text-text-secondary hover:text-text-primary"
        )}
      >
        <ShieldIcon className="h-4 w-4 inline mr-2" />
        Brands ({brandStats.total})
      </button>
      <button
        role="tab"
        aria-selected={activeTab === "general"}
        onClick={() => onTabChange("general")}
        className={cn(
          "flex-1 px-6 py-4 text-sm font-medium border-b-2 transition-colors",
          activeTab === "general"
            ? "border-brand-600 text-brand-600 dark:text-brand-400"
            : "border-transparent text-text-secondary hover:text-text-primary"
        )}
      >
        <MailIcon className="h-4 w-4 inline mr-2" />
        General ({genStats.total})
      </button>
    </nav>
  );
}
