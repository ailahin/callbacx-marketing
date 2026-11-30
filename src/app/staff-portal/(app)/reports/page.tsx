"use client";

import * as React from "react";
import { PageHero } from "@/components/sections/PageHero";
import { SectionTitle } from "@/components/ui/SectionTitle";
import {
  StatsCard,
  DataTable,
  ChartCard,
  BarChart,
  LineChart,
  ExportButton,
  QuickFilter,
} from "@/components/admin";
import { Button } from "@/components/ui/Button";
import { ShieldIcon, BarChart3, UsersIcon, TargetIcon, TrendingUpIcon, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { getCampaignReports, getReportStats, getMonthlyPerformance, getBrandPerformance, CampaignReport, MonthlyPerformance, BrandPerformance } from "./action";

const STATUS_COLORS: Record<string, string> = {
  active: "bg-sage-100 text-sage-700 dark:bg-sage-900/20 dark:text-sage-300",
  paused: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800/20 dark:text-neutral-300",
  completed: "bg-brand-100 text-brand-700 dark:bg-brand-900/20 dark:text-brand-300",
  draft: "bg-accent-100 text-accent-700 dark:bg-accent-900/20 dark:text-accent-300",
  pending_approval: "bg-warning-100 text-warning-700 dark:bg-warning-900/20 dark:text-warning-300",
  published: "bg-brand-100 text-brand-700 dark:bg-brand-900/20 dark:text-brand-300",
  cancelled: "bg-error-100 text-error-700 dark:bg-error-900/20 dark:text-error-300",
  archived: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800/20 dark:text-neutral-300",
};

export default function StaffReportsPage() {
  const [reports, setReports] = React.useState<CampaignReport[]>([]);
  const [stats, setStats] = React.useState<{
    totalBudget: number;
    totalSpend: number;
    totalReach: number;
    totalConversions: number;
    avgROI: number;
    totalCampaigns: number;
    activeCampaigns: number;
  } | null>(null);
  const [monthlyPerformance, setMonthlyPerformance] = React.useState<MonthlyPerformance[]>([]);
  const [brandPerformance, setBrandPerformance] = React.useState<BrandPerformance[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [activeFilter, setActiveFilter] = React.useState("all");

  React.useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError(null);

    try {
      const [reportsResult, statsResult, monthlyResult, brandResult] = await Promise.all([
        getCampaignReports(),
        getReportStats(),
        getMonthlyPerformance(),
        getBrandPerformance(),
      ]);

      if (reportsResult.error) throw new Error(reportsResult.error);
      if (statsResult.error) throw new Error(statsResult.error);
      if (monthlyResult.error) throw new Error(monthlyResult.error);
      if (brandResult.error) throw new Error(brandResult.error);

      setReports(reportsResult.data);
      setStats(statsResult.data);
      setMonthlyPerformance(monthlyResult.data);
      setBrandPerformance(brandResult.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load reports");
    } finally {
      setLoading(false);
    }
  }

  const filteredReports = activeFilter === "all"
    ? reports
    : reports.filter((r) => r.status === activeFilter);

  const statusCounts = {
    all: reports.length,
    active: reports.filter((r) => r.status === "active").length,
    completed: reports.filter((r) => r.status === "completed").length,
    paused: reports.filter((r) => r.status === "paused").length,
    draft: reports.filter((r) => r.status === "draft").length,
    pending_approval: reports.filter((r) => r.status === "pending_approval").length,
    published: reports.filter((r) => r.status === "published").length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2 text-text-secondary">
          <svg className="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Loading reports…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400">
        {error}
        <Button variant="outline" size="sm" onClick={loadData} className="mt-3">
          Retry
        </Button>
      </div>
    );
  }

  const totalBudget = stats?.totalBudget ?? 0;
  const totalSpend = stats?.totalSpend ?? 0;
  const totalReach = stats?.totalReach ?? 0;
  const totalConversions = stats?.totalConversions ?? 0;
  const avgROI = stats?.avgROI ?? 0;

  return (
    <div className="space-y-8">
      <PageHero
        title="Data Analyst Reports"
        description="Comprehensive campaign analytics, performance insights, and exportable reports for data-driven decisions."
        imagePosition="none"
        cta={{
          label: "Refresh Data",
          onClick: loadData,
        }}
      />

      {/* Executive Summary Stats */}
      <SectionTitle title="Executive Summary" textAlign="left" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatsCard
          title="Total Budget"
          value={`$${totalBudget.toLocaleString()}`}
          icon={<ShieldIcon className="h-5 w-5" />}
          color="brand"
        />
        <StatsCard
          title="Total Spend"
          value={`$${totalSpend.toLocaleString()}`}
          change={{ value: totalBudget > 0 ? `(${((totalSpend / totalBudget) * 100).toFixed(1)}% of budget)` : "—", positive: false }}
          trend="down"
          icon={<svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          color="accent"
        />
        <StatsCard
          title="Total Reach"
          value={totalReach.toLocaleString()}
          icon={<UsersIcon className="h-5 w-5" />}
          color="sage"
        />
        <StatsCard
          title="Total Conversions"
          value={totalConversions.toLocaleString()}
          icon={<TargetIcon className="h-5 w-5" />}
          color="brand"
        />
        <StatsCard
          title="Avg ROI"
          value={avgROI.toFixed(2)}
          change={{ value: "+0.4 vs last quarter", positive: true }}
          trend="up"
          icon={<TrendingUpIcon className="h-5 w-5" />}
          color="sage"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard
          title="Monthly Spend vs Reach"
          subtitle="Campaign spending and audience reach over time"
        >
          <div className="flex items-end justify-between gap-4 h-[200px]">
            <LineChart
              data={monthlyPerformance.map((d) => ({ name: d.name, value: d.spend }))}
              color="#4f46e5"
            />
          </div>
        </ChartCard>
        <ChartCard
          title="Conversions by Brand"
          subtitle="Top performing brands by conversion volume"
        >
          <BarChart data={brandPerformance} color="#d9653e" />
        </ChartCard>
      </div>

      {/* Reports Table with Export */}
      <SectionTitle title="Campaign Reports" textAlign="left" />
      <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-sm dark:border-neutral-800 overflow-hidden">
        <div className="border-b border-border-subtle dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/30 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-text-primary">All Campaign Reports</h3>
            <p className="text-xs text-text-tertiary mt-1">
              {reports.length} campaigns • {statusCounts.active} active
            </p>
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <QuickFilter
              filters={[
                { label: "All", value: "all", count: statusCounts.all },
                { label: "Active", value: "active", count: statusCounts.active },
                { label: "Completed", value: "completed", count: statusCounts.completed },
                { label: "Paused", value: "paused", count: statusCounts.paused },
                { label: "Draft", value: "draft", count: statusCounts.draft },
                { label: "Pending", value: "pending_approval", count: statusCounts.pending_approval },
                { label: "Published", value: "published", count: statusCounts.published },
              ]}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              onClear={() => setActiveFilter("all")}
            />
            <div className="flex gap-2">
              <ExportButton
                data={filteredReports}
                filename="callbacx-reports"
              />
              <Button
                onClick={() => window.print()}
                className="flex items-center gap-2 text-sm font-medium"
                variant="outline"
                size="sm"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg> PDF
              </Button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <DataTable
            columns={[
              { key: "id", label: "Report ID", width: "120px" },
              { key: "campaignName", label: "Campaign" },
              { key: "brand", label: "Brand" },
              { key: "influencer", label: "Influencer" },
              {
                key: "status",
                label: "Status",
                format: (value) => {
                  const str = String(value ?? "");
                  return (
                    <span className={cn("px-2.5 py-1 rounded-full text-xs font-medium", STATUS_COLORS[str as keyof typeof STATUS_COLORS] ?? STATUS_COLORS.draft)}>
                      {str.charAt(0).toUpperCase() + str.slice(1)}
                    </span>
                  );
                },
              },
              { key: "budget", label: "Budget", format: (v) => `$${Number(v).toLocaleString()}` },
              { key: "spend", label: "Spend", format: (v) => `$${Number(v).toLocaleString()}` },
              { key: "reach", label: "Reach", format: (v) => Number(v).toLocaleString() },
              { key: "engagement", label: "Engagement", format: (v) => `${Number(v)}%` },
              { key: "conversions", label: "Conversions", format: (v) => Number(v).toLocaleString() },
              { key: "roi", label: "ROI", format: (v) => `${Number(v).toFixed(2)}x` },
            ]}
            data={filteredReports as unknown as Record<string, unknown>[]}
            emptyMessage="No reports found"
          />
        </div>
      </div>

      {/* Sustainability & Security Note */}
      <div className="rounded-2xl border border-border-subtle bg-neutral-50/50 dark:bg-neutral-800/30 p-6 dark:border-neutral-800">
        <h3 className="text-sm font-semibold text-text-primary mb-3">Data Analyst Notes</h3>
        <ul className="space-y-2 text-xs text-text-secondary">
          <li className="flex items-start gap-2">
            <span className="flex-shrink-0 mt-0.5 text-brand-600 dark:text-brand-400">•</span>
            All reports are email-managed — no public dashboards or member portals
          </li>
          <li className="flex items-start gap-2">
            <span className="flex-shrink-0 mt-0.5 text-brand-600 dark:text-brand-400">•</span>
            Export as CSV opens natively in Excel; PDF via browser print
          </li>
          <li className="flex items-start gap-2">
            <span className="flex-shrink-0 mt-0.5 text-brand-600 dark:text-brand-400">•</span>
            CSRF tokens protect all state-changing staff actions
          </li>
          <li className="flex items-start gap-2">
            <span className="flex-shrink-0 mt-0.5 text-brand-600 dark:text-brand-400">•</span>
            Dark mode reduces energy consumption on OLED displays
          </li>
        </ul>
      </div>
    </div>
  );
}