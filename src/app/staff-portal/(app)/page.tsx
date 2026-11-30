"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { PageHero } from "@/components/sections/PageHero";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { cn } from "@/lib/utils";
import {
  StatsCard,
  DataTable,
  ChartCard,
  BarChart,
  LineChart,
  ExportButton,
  QuickFilter,
} from "@/components/admin";
import { ShieldIcon, MailIcon, UsersIcon, PlayIcon, UserIcon, FileText } from "lucide-react";
import { getCampaignStats } from "./campaigns/action";
import { getEnquiryStats } from "./enquiries/action";
import { getMonthlyPerformance } from "./reports/action";

const STATUS_COLORS: Record<string, string> = {
  draft: "bg-accent-100 text-accent-700 dark:bg-accent-900/20 dark:text-accent-300",
  pending_approval: "bg-warning-100 text-warning-700 dark:bg-warning-900/20 dark:text-warning-300",
  published: "bg-brand-100 text-brand-700 dark:bg-brand-900/20 dark:text-brand-300",
  active: "bg-sage-100 text-sage-700 dark:bg-sage-900/20 dark:text-sage-300",
  paused: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800/20 dark:text-neutral-300",
  completed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300",
  cancelled: "bg-error-100 text-error-700 dark:bg-error-900/20 dark:text-error-300",
  archived: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800/20 dark:text-neutral-300",
};

const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  pending_approval: "Pending Approval",
  published: "Published",
  active: "Active",
  paused: "Paused",
  completed: "Completed",
  cancelled: "Cancelled",
  archived: "Archived",
};

interface DashboardStats {
  campaigns: {
    total: number;
    active: number;
    draft: number;
    completed: number;
    totalBudget: number;
  } | null;
  enquiries: {
    influencer: {
      total: number;
      new: number;
      reviewing: number;
      qualified: number;
      converted: number;
    };
    brand: {
      total: number;
      new: number;
      reviewing: number;
      qualified: number;
      converted: number;
    };
  } | null;
}

interface RecentCampaign {
  id: string;
  title: string;
  status: string;
  budget_total: number;
  budget_currency: string;
  brand_name: string | null;
  created_at: string;
}

export default function StaffPortalDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = React.useState<DashboardStats>({ campaigns: null, enquiries: null });
  const [recentCampaigns, setRecentCampaigns] = React.useState<RecentCampaign[]>([]);
  const [monthlyData, setMonthlyData] = React.useState<{ name: string; value: number }[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [enquiryWarning, setEnquiryWarning] = React.useState<string | null>(null);

  React.useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    setLoading(true);
    setError(null);
    setEnquiryWarning(null);

    try {
      const campaignStatsResult = await getCampaignStats();

      // Enquiry stats are fetched independently — if they fail, keep campaign stats
      // and show a warning instead of blocking the whole dashboard.
      let enquiryStatsResult: { data: DashboardStats["enquiries"] | null; error: string | null } = { data: null, error: null };
      try {
        enquiryStatsResult = await getEnquiryStats();
      } catch {
        // handled below
      }

      if (campaignStatsResult.error) {
        throw new Error(campaignStatsResult.error);
      }

      if (enquiryStatsResult.error) {
        setEnquiryWarning(
          `Enquiry stats unavailable: ${enquiryStatsResult.error}. Run \`npx supabase migration up\` and reload schema if tables are missing.`
        );
      }

      // Monthly performance from real campaign data
      let monthlyResult: { data: { name: string; value: number }[] | null } = { data: [] };
      try {
        monthlyResult = await getMonthlyPerformance();
      } catch {
        // fall back to empty
      }

      setStats({
        campaigns: campaignStatsResult.data,
        enquiries: enquiryStatsResult.data ?? null,
      });

      setMonthlyData(
        monthlyResult.data?.map((m) => ({ name: m.name, value: m.spend })) ?? []
      );

      // Parse recent campaigns from API endpoint
      try {
        const campaignsResponse = await fetch("/api/admin/campaigns?limit=5");
        const campaignsResult = await campaignsResponse.json();
        if (campaignsResult.data) {
          setRecentCampaigns(campaignsResult.data);
        }
      } catch {
        // Recent campaigns API may not exist — that's OK.
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }

  const campaignStats = stats.campaigns ?? { total: 0, active: 0, draft: 0, completed: 0, totalBudget: 0 };
  const enquiryStats = stats.enquiries ?? {
    influencer: { total: 0, new: 0, reviewing: 0, qualified: 0, converted: 0 },
    brand: { total: 0, new: 0, reviewing: 0, qualified: 0, converted: 0 },
  };

  const statusDistribution = [
    { name: "Active", value: campaignStats?.active ?? 0 },
    { name: "Draft", value: campaignStats?.draft ?? 0 },
    { name: "Completed", value: campaignStats?.completed ?? 0 },
    { name: "Other", value: Math.max(0, (campaignStats?.total ?? 0) - (campaignStats?.active ?? 0) - (campaignStats?.draft ?? 0) - (campaignStats?.completed ?? 0)) },
  ];

  const filters = [
    { label: "All", value: "all", count: campaignStats?.total ?? 0 },
    { label: "Active", value: "active", count: campaignStats?.active ?? 0 },
    { label: "Draft", value: "draft", count: campaignStats?.draft ?? 0 },
    { label: "Completed", value: "completed", count: campaignStats?.completed ?? 0 },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2 text-text-secondary">
          <svg className="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Loading dashboard…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400">
        {error}
        <button
          onClick={loadDashboardData}
          className="mt-3 text-sm underline hover:text-brand-600"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHero
        title="Staff Portal"
        description="Manage campaigns, view data analyst reports, and export campaign data securely."
        imagePosition="none"
        cta={{
          label: "New Campaign",
          href: "/staff-portal/campaigns",
        }}
      />

      {enquiryWarning && (
        <div className="rounded-lg border border-warning-200 bg-warning-50 dark:bg-warning-900/10 p-4 text-warning-700 dark:text-warning-400">
          {enquiryWarning}
        </div>
      )}

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <StatsCard
          title="Total Campaigns"
          value={campaignStats.total}
          icon={<FileText className="h-5 w-5" />}
          color="brand"
          subtitle="All campaigns"
        />
        <StatsCard
          title="Active Campaigns"
          value={campaignStats.active}
          icon={<PlayIcon className="h-5 w-5" />}
          color="sage"
          subtitle="Currently running"
        />
        <StatsCard
          title="Total Budget"
          value={`$${campaignStats.totalBudget.toLocaleString()}`}
          icon={<ShieldIcon className="h-5 w-5" />}
          color="accent"
          subtitle="Combined budgets"
        />
        <StatsCard
          title="Completed"
          value={campaignStats.completed}
          icon={<UsersIcon className="h-5 w-5" />}
          color="neutral"
          subtitle="Delivered campaigns"
        />
        <StatsCard
          title="Influencer Enquiries"
          value={enquiryStats.influencer.total}
          icon={<UserIcon className="h-5 w-5" />}
          color="brand"
          subtitle={`${enquiryStats.influencer.new} awaiting review`}
        />
        <StatsCard
          title="Brand Enquiries"
          value={enquiryStats.brand.total}
          icon={<MailIcon className="h-5 w-5" />}
          color="accent"
          subtitle={`${enquiryStats.brand.new} awaiting review`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Recent Campaigns */}
        <div className="lg:col-span-2">
          <SectionTitle title="Recent Campaigns" textAlign="left" />
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <QuickFilter
                filters={filters}
                activeFilter="all"
                onFilterChange={() => {}}
                onClear={() => {}}
              />
              <ExportButton
                data={recentCampaigns.map((c) => ({
                  id: c.id,
                  title: c.title,
                  status: c.status,
                  brand: c.brand_name,
                  budget: c.budget_total,
                  currency: c.budget_currency,
                  created_at: c.created_at,
                }))}
                filename="recent-campaigns"
              />
            </div>
            <DataTable
              columns={[
                { key: "title", label: "Campaign", sortable: true, width: "280px" },
                { key: "brand_name", label: "Brand", sortable: true, width: "180px" },
                {
                  key: "status",
                  label: "Status",
                  sortable: true,
                  width: "140px",
                  format: (value) => (
                    <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium", STATUS_COLORS[value as string])}>
                      {STATUS_LABELS[value as string] ?? value}
                    </span>
                  ),
                },
                { key: "budget_total", label: "Budget", sortable: true, width: "120px", format: (v) => `${(v as { budget_currency?: string } | null)?.budget_currency ?? "USD"} ${Number(v as number).toLocaleString()}` },
                { key: "created_at", label: "Created", sortable: true, width: "120px", format: (v) => new Date(String(v)).toLocaleDateString() },
              ]}
              data={recentCampaigns.map((c) => ({
                id: c.id,
                title: c.title,
                status: c.status,
                brand: c.brand_name,
                budget: c.budget_total,
                currency: c.budget_currency,
                created_at: c.created_at,
              })) as Record<string, unknown>[]}
              onRowClick={(row) => {
                router.push(`/staff-portal/campaigns/${String(row.id)}`);
              }}
              emptyMessage="No recent campaigns"
            />
          </div>
        </div>

        {/* Right: Charts & Info */}
        <div className="lg:col-span-1 space-y-6">
          <ChartCard
            title="Campaigns by Status"
            subtitle="Distribution of campaign statuses"
          >
            <BarChart data={statusDistribution} color="#4f46e5" />
          </ChartCard>
          <ChartCard
            title="Monthly Activity"
            subtitle="Estimated campaign activity by month"
          >
            <LineChart data={monthlyData.length > 0 ? monthlyData : [
              { name: "May", value: 0 },
              { name: "Jun", value: 0 },
              { name: "Jul", value: 0 },
              { name: "Aug", value: 0 },
              { name: "Sep", value: 0 },
              { name: "Oct", value: 0 },
            ]} color="#4f46e5" />
          </ChartCard>
          <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
            <h3 className="text-sm font-semibold text-text-primary mb-3">Quick Actions</h3>
            <ul className="space-y-2 text-sm text-text-secondary">
              <li className="flex items-center gap-2 p-2 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors cursor-pointer" onClick={() => router.push("/staff-portal/campaigns/create")}>
                <FileText className="h-4 w-4 text-brand-600 dark:text-brand-400" />
                Create New Campaign
              </li>
              <li className="flex items-center gap-2 p-2 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors cursor-pointer" onClick={() => router.push("/staff-portal/enquiries")}>
                <UserIcon className="h-4 w-4 text-sage-600 dark:text-sage-400" />
                Review Enquiries ({enquiryStats.influencer.new + enquiryStats.brand.new} new)
              </li>
              <li className="flex items-center gap-2 p-2 rounded-lg hover:bg-neutral-50 dark:bg-neutral-800/50 transition-colors cursor-pointer" onClick={() => router.push("/staff-portal/users")}>
                <ShieldIcon className="h-4 w-4 text-accent-600 dark:text-accent-400" />
                Manage Users
              </li>
              <li className="flex items-center gap-2 p-2 rounded-lg hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors cursor-pointer" onClick={() => router.push("/staff-portal/audit-logs")}>
                <ShieldIcon className="h-4 w-4 text-warning-600 dark:text-warning-400" />
                View Audit Logs
              </li>
            </ul>
          </div>
          <div className="rounded-2xl border border-border-subtle bg-neutral-50/50 dark:bg-neutral-800/30 p-6 dark:border-neutral-800">
            <h3 className="text-sm font-semibold text-text-primary mb-3">Sustainability</h3>
            <ul className="space-y-2 text-xs text-text-secondary">
              <li className="flex items-start gap-2">
                <span className="flex-shrink-0 mt-0.5 text-brand-600 dark:text-brand-400">•</span>
                No public dashboards — reduces server load
              </li>
              <li className="flex items-start gap-2">
                <span className="flex-shrink-0 mt-0.5 text-brand-600 dark:text-brand-400">•</span>
                Email-managed campaigns — minimal data transfer
              </li>
              <li className="flex items-start gap-2">
                <span className="flex-shrink-0 mt-0.5 text-brand-600 dark:text-brand-400">•</span>
                Dark mode support — energy efficient on OLED screens
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
