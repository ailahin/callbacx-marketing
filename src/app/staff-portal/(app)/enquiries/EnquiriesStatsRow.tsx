"use client";

import * as React from "react";
import { StatsCard } from "@/components/admin";
import { UserIcon, ShieldIcon, MailIcon, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

interface EnquiriesStatsRowProps {
  activeTab: "influencer" | "brand" | "general";
  infStats: {
    total: number;
    new: number;
    reviewing: number;
    qualified: number;
    converted: number;
  };
  brandStats: {
    total: number;
    new: number;
    reviewing: number;
    qualified: number;
    converted: number;
  };
  genStats: {
    total: number;
    new: number;
    reviewing: number;
    qualified: number;
    converted: number;
  };
}

export function EnquiriesStatsRow({
  activeTab,
  infStats,
  brandStats,
  genStats,
}: EnquiriesStatsRowProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatsCard
        title={
          activeTab === "influencer"
            ? "Influencer Enquiries"
            : activeTab === "brand"
              ? "Brand Enquiries"
              : "General Enquiries"
        }
        value={
          activeTab === "influencer"
            ? infStats.total
            : activeTab === "brand"
              ? brandStats.total
              : genStats.total
        }
        icon={
          activeTab === "influencer" ? (
            <UserIcon className="h-5 w-5" />
          ) : activeTab === "brand" ? (
            <ShieldIcon className="h-5 w-5" />
          ) : (
            <MailIcon className="h-5 w-5" />
          )}
        color="brand"
      />
      <StatsCard
        title="New"
        value={
          activeTab === "influencer"
            ? infStats.new
            : activeTab === "brand"
              ? brandStats.new
              : 0
        }
        icon={<MailIcon className="h-5 w-5" />}
        color="brand"
      />
      <StatsCard
        title="Reviewing"
        value={
          activeTab === "influencer"
            ? infStats.reviewing
            : activeTab === "brand"
              ? brandStats.reviewing
              : 0
        }
        icon={<ShieldIcon className="h-5 w-5" />}
        color="warning"
      />
      <StatsCard
        title="Qualified"
        value={
          activeTab === "influencer"
            ? infStats.qualified
            : activeTab === "brand"
              ? brandStats.qualified
              : 0
        }
        icon={<MessageSquare className="h-5 w-5" />}
        color="sage"
      />
    </div>
  );
}
