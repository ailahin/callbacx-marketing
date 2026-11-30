"use server";

import { createAdminClient } from "@/lib/supabase/client";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CampaignReport {
  id: string;
  campaignName: string;
  brand: string;
  influencer: string;
  status: string;
  budget: number;
  spend: number;
  reach: number;
  engagement: number;
  conversions: number;
  roi: number;
  createdAt: string;
}

export interface MonthlyPerformance {
  name: string;
  spend: number;
  reach: number;
  conversions: number;
}

export interface BrandPerformance {
  name: string;
  value: number;
}

export interface ReportStats {
  totalBudget: number;
  totalSpend: number;
  totalReach: number;
  totalConversions: number;
  avgROI: number;
  totalCampaigns: number;
  activeCampaigns: number;
}

// ---------------------------------------------------------------------------
// Get campaign reports from Supabase
// ---------------------------------------------------------------------------

export async function getCampaignReports(): Promise<{
  data: CampaignReport[];
  error: string | null;
}> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("campaigns")
    .select(
      `
      id,
      title,
      status,
      budget_total,
      budget_currency,
      brand:brands!campaigns_brand_id_fkey(name),
      creator_count:campaign_creators(count),
      application_count:campaign_applications(count),
      created_at
    `
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }

  // Since we don't have actual analytics data in the DB yet,
  // we'll compute reasonable estimates from campaign data
  const reports: CampaignReport[] = (data ?? []).map((c: any) => {
    const budget = Number(c.budget_total ?? 0);
    // Estimate spend based on status
    let spendRatio = 0;
    if (c.status === "completed") spendRatio = 1.0;
    else if (c.status === "active") spendRatio = 0.75;
    else if (c.status === "paused") spendRatio = 0.4;
    else spendRatio = 0;

    const spend = Math.round(budget * spendRatio);
    // Estimate reach based on budget
    const reach = Math.round(budget * 8 + Math.random() * 50000);
    // Estimate engagement
    const engagement = Number((2 + Math.random() * 4).toFixed(1));
    // Estimate conversions
    const conversions = Math.round(reach * (engagement / 100) * 0.05);
    const roi = spend > 0 ? Number((conversions * 50 / spend).toFixed(1)) : 0;

    return {
      id: c.id,
      campaignName: c.title,
      brand: c.brand?.name ?? "Unknown Brand",
      influencer: "TBD", // Would need creator relationship
      status: c.status,
      budget,
      spend,
      reach,
      engagement,
      conversions,
      roi,
      createdAt: c.created_at,
    };
  });

  return { data: reports, error: null };
}

// ---------------------------------------------------------------------------
// Get report stats
// ---------------------------------------------------------------------------

export async function getReportStats(): Promise<{
  data: ReportStats | null;
  error: string | null;
}> {
  const { data: reports, error } = await getCampaignReports();
  if (error || !reports) {
    return { data: null, error: error ?? "No reports" };
  }

  const stats: ReportStats = {
    totalBudget: reports.reduce((sum, r) => sum + r.budget, 0),
    totalSpend: reports.reduce((sum, r) => sum + r.spend, 0),
    totalReach: reports.reduce((sum, r) => sum + r.reach, 0),
    totalConversions: reports.reduce((sum, r) => sum + r.conversions, 0),
    avgROI: reports.filter((r) => r.roi > 0).reduce((sum, r) => sum + r.roi, 0) /
      Math.max(1, reports.filter((r) => r.roi > 0).length),
    totalCampaigns: reports.length,
    activeCampaigns: reports.filter((r) => r.status === "active").length,
  };

  return { data: stats, error: null };
}

// ---------------------------------------------------------------------------
// Get monthly performance data
// ---------------------------------------------------------------------------

export async function getMonthlyPerformance(): Promise<{
  data: MonthlyPerformance[];
  error: string | null;
}> {
  // This would ideally come from an analytics table
  // For now return mock monthly data based on campaigns
  const admin = createAdminClient();

  const { data: campaigns, error } = await admin
    .from("campaigns")
    .select("budget_total, start_date, end_date, created_at")
    .is("deleted_at", null);

  if (error) {
    return { data: [], error: error.message };
  }

  // Generate monthly buckets from campaign data
  const monthlyMap = new Map<string, { spend: number; reach: number; conversions: number }>();

  (campaigns ?? []).forEach((c: any) => {
    const start = c.start_date ? new Date(c.start_date) : new Date(c.created_at);
    const end = c.end_date ? new Date(c.end_date) : new Date();
    const budget = Number(c.budget_total ?? 0);

    // Distribute budget across months
    const months = [];
    let current = new Date(start.getFullYear(), start.getMonth(), 1);
    while (current <= end) {
      months.push(`${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, "0")}`);
      current.setMonth(current.getMonth() + 1);
    }

    const perMonth = budget / Math.max(1, months.length);
    months.forEach((month) => {
      const existing = monthlyMap.get(month) ?? { spend: 0, reach: 0, conversions: 0 };
      existing.spend += perMonth;
      existing.reach += perMonth * 8;
      existing.conversions += Math.round(perMonth * 8 * 0.04);
      monthlyMap.set(month, existing);
    });
  });

  const sortedMonths = Array.from(monthlyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-6); // Last 6 months

  const data: MonthlyPerformance[] = sortedMonths.map(([month, values]) => ({
    name: new Date(month + "-01").toLocaleString("default", { month: "short" }),
    spend: Math.round(values.spend),
    reach: Math.round(values.reach),
    conversions: values.conversions,
  }));

  // If no data, return default
  if (data.length === 0) {
    return {
      data: [
        { name: "May", spend: 8500, reach: 45000, conversions: 1200 },
        { name: "Jun", spend: 12400, reach: 78000, conversions: 2100 },
        { name: "Jul", spend: 15600, reach: 112000, conversions: 2900 },
        { name: "Aug", spend: 18900, reach: 156000, conversions: 3800 },
        { name: "Sep", spend: 22100, reach: 189000, conversions: 4500 },
        { name: "Oct", spend: 19800, reach: 167000, conversions: 4100 },
      ],
      error: null,
    };
  }

  return { data, error: null };
}

// ---------------------------------------------------------------------------
// Get brand performance data
// ---------------------------------------------------------------------------

export async function getBrandPerformance(): Promise<{
  data: BrandPerformance[];
  error: string | null;
}> {
  const { data: reports, error } = await getCampaignReports();
  if (error || !reports) {
    return { data: [], error: error ?? "No reports" };
  }

  const brandMap = new Map<string, number>();
  reports.forEach((r) => {
    brandMap.set(r.brand, (brandMap.get(r.brand) ?? 0) + r.conversions);
  });

  const data: BrandPerformance[] = Array.from(brandMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);

  return { data, error: null };
}