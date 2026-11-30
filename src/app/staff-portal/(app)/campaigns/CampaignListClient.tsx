"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { PageHero } from "@/components/sections/PageHero";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { cn } from "@/lib/utils";
import {
  StatsCard,
  DataTable,
  QuickFilter,
  ExportButton,
} from "@/components/admin";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  FileText,
  PlayIcon,
  ShieldIcon,
  UsersIcon,
  DocumentIcon,
  PlusIcon,
  Search,
  Filter,
  ChevronDown,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
} from "lucide-react";
import {
  listCampaigns,
  deleteCampaign,
  updateCampaignStatus,
  getCampaignStats,
  getBrandsForSelect,
  getCategoriesForSelect,
  CreateCampaignInput,
} from "./action";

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

const STATUS_OPTIONS = [
  { value: "all", label: "All", count: 0 },
  { value: "draft", label: "Draft", count: 0 },
  { value: "pending_approval", label: "Pending", count: 0 },
  { value: "published", label: "Published", count: 0 },
  { value: "active", label: "Active", count: 0 },
  { value: "paused", label: "Paused", count: 0 },
  { value: "completed", label: "Completed", count: 0 },
  { value: "cancelled", label: "Cancelled", count: 0 },
  { value: "archived", label: "Archived", count: 0 },
];

interface Campaign {
  id: string;
  title: string;
  status: string;
  budget_total: number;
  budget_currency: string;
  brand_id: string;
  brand_name: string | null;
  creator_count: number;
  application_count: number;
  start_date: string | null;
  end_date: string | null;
  created_at: string;
  updated_at: string;
}

interface CampaignListClientProps {
  adminId: string;
  adminName: string;
}

export function CampaignListClient({ adminId, adminName }: CampaignListClientProps) {
  const router = useRouter();
  const [campaigns, setCampaigns] = React.useState<Campaign[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [stats, setStats] = React.useState<any>(null);
  const [activeFilter, setActiveFilter] = React.useState("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const pageSize = 25;
  const [showCreateModal, setShowCreateModal] = React.useState(false);
  const [creating, setCreating] = React.useState(false);
  const [formData, setFormData] = React.useState<CreateCampaignInput>({
    brand_id: "",
    title: "",
    description: "",
    brief: "",
    category_id: "",
    status: "draft",
    objective: "",
    target_audience: {},
    budget_total: 0,
    budget_currency: "USD",
    compensation_model: "negotiable",
    payment_terms: "",
    start_date: "",
    end_date: "",
    application_deadline: "",
    location_requirements: {},
    platform_requirements: [],
    visibility: "public",
    approval_required: true,
  });
  const [formError, setFormError] = React.useState<string | null>(null);
  const [brands, setBrands] = React.useState<Array<{ id: string; name: string }>>([]);
  const [categories, setCategories] = React.useState<Array<{ id: string; name: string }>>([]);
  const [deleting, setDeleting] = React.useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = React.useState<string | null>(null);

  React.useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [campaignsResult, statsResult, brandsResult, categoriesResult] = await Promise.all([
        listCampaigns({ search: searchQuery, status: activeFilter !== "all" ? activeFilter as any : undefined, limit: pageSize, offset: (page - 1) * pageSize }),
        getCampaignStats(),
        getBrandsForSelect(),
        getCategoriesForSelect(),
      ]);

      if (campaignsResult.error) throw new Error(campaignsResult.error);
      if (statsResult.error) throw new Error(statsResult.error);

      setCampaigns(campaignsResult.data);
      setTotal(campaignsResult.total);
      setStats(statsResult.data);

      // Update filter counts
      setBrands(brandsResult.data ?? []);
      setCategories(categoriesResult.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load campaigns");
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    await loadData();
  }

  async function handleFilterChange(status: string) {
    setActiveFilter(status);
    setPage(1);
    await loadData();
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setCreating(true);

    try {
      // Import createCampaign dynamically to avoid server/client issues
      const { createCampaign } = await import("./action");
      const result = await createCampaign(formData);
      if (result.error) {
        setFormError(result.error);
      } else {
        setShowCreateModal(false);
        setFormData({
          brand_id: "",
          title: "",
          description: "",
          brief: "",
          category_id: "",
          status: "draft",
          objective: "",
          target_audience: {},
          budget_total: 0,
          budget_currency: "USD",
          compensation_model: "negotiable",
          payment_terms: "",
          start_date: "",
          end_date: "",
          application_deadline: "",
          location_requirements: {},
          platform_requirements: [],
          visibility: "public",
          approval_required: true,
        });
        await loadData();
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to create campaign");
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this campaign? This cannot be undone.")) return;
    setDeleting(id);

    try {
      const result = await deleteCampaign(id);
      if (result.error) {
        setError(result.error);
      } else {
        await loadData();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete campaign");
    } finally {
      setDeleting(null);
    }
  }

  async function handleStatusChange(id: string, newStatus: string) {
    setUpdatingStatus(id);
    try {
      const result = await updateCampaignStatus(id, newStatus, adminId);
      if (result.error) {
        setError(result.error);
      } else {
        await loadData();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setUpdatingStatus(null);
    }
  }

  const filteredStats = React.useMemo(() => {
    if (!stats) return STATUS_OPTIONS;
    return STATUS_OPTIONS.map((opt) => {
      if (opt.value === "all") return { ...opt, count: stats.total };
      if (opt.value === "draft") return { ...opt, count: stats.draft };
      if (opt.value === "active") return { ...opt, count: stats.active };
      if (opt.value === "completed") return { ...opt, count: stats.completed };
      return { ...opt, count: 0 };
    });
  }, [stats]);

  const totalPages = Math.ceil(total / pageSize) || 1;

  if (loading && campaigns.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2 text-text-secondary">
          <svg className="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Loading campaigns…</span>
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

  return (
    <div className="space-y-8">
      <PageHero
        title="Campaign Management"
        description="Create, track, and manage all customer campaigns. Export data as Excel or PDF reports."
        imagePosition="none"
        cta={{
          label: "New Campaign",
          href: "/staff-portal/campaigns/create",
        }}
        removeBottomPadding
      />

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Campaigns"
          value={stats?.total ?? campaigns.length}
          icon={<FileText className="h-5 w-5" />}
          color="brand"
        />
        <StatsCard
          title="Active"
          value={stats?.active ?? 0}
          icon={<PlayIcon className="h-5 w-5" />}
          color="sage"
        />
        <StatsCard
          title="Total Budget"
          value={`$${(stats?.totalBudget ?? 0).toLocaleString()}`}
          icon={<ShieldIcon className="h-5 w-5" />}
          color="accent"
        />
        <StatsCard
          title="Completed"
          value={stats?.completed ?? 0}
          icon={<UsersIcon className="h-5 w-5" />}
          color="neutral"
        />
      </div>

      <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-sm dark:border-neutral-800 overflow-hidden">
        <div className="border-b border-border-subtle dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/30 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-2">
              <SectionTitle title="All Campaigns" textAlign="left" />
            </div>

            {/* Search + Filters */}
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
              <form onSubmit={handleSearch} className="relative w-full sm:w-80 md:w-96">
                <Search className="h-4 w-4 absolute left-3 top-3.5 text-text-tertiary" />
                <Input
                  type="search"
                  placeholder="Search campaigns…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-3 h-9 rounded-lg border border-border-subtle bg-input text-sm"
                  maxLength="100"
                />
              </form>

              <QuickFilter
                filters={filteredStats}
                activeFilter={activeFilter}
                onFilterChange={handleFilterChange}
                onClear={() => handleFilterChange("all")}
              />
            </div>

            {/* Actions - always visible */}
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
              <Button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 w-full sm:w-auto bg-brand-600 hover:bg-brand-700 text-white font-medium"
              >
                <PlusIcon className="h-4 w-4" /> Create Campaign
              </Button>
              <div className="w-full sm:w-auto">
                <ExportButton
                  data={campaigns.map((c) => ({
                    id: c.id,
                    title: c.title,
                    status: c.status,
                    brand: c.brand_name,
                    budget: c.budget_total,
                    currency: c.budget_currency,
                    start_date: c.start_date,
                    created_at: c.created_at,
                  }))}
                  filename="campaigns"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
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
              { key: "creator_count", label: "Creators", sortable: true, width: "90px", format: (v) => String(v) },
              { key: "application_count", label: "Applications", sortable: true, width: "110px", format: (v) => String(v) },
              { key: "start_date", label: "Start Date", sortable: true, width: "120px", format: (v) => v ? new Date(String(v)).toLocaleDateString() : "—" },
              { key: "created_at", label: "Created", sortable: true, width: "120px", format: (v) => new Date(String(v)).toLocaleDateString() },
            ]}
            data={campaigns as unknown as Record<string, unknown>[]}
            loading={loading}
            onRowClick={(row) => {
              router.push(`/staff-portal/campaigns/${row.id}`);
            }}
            emptyMessage="No campaigns found"
          />
        </div>

        {totalPages > 1 && (
          <div className="border-t border-border-subtle dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/30 px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <span className="text-xs text-text-secondary">
              Showing {((page - 1) * pageSize) + 1} to {Math.min(page * pageSize, total)} of {total}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => { setPage(page - 1); loadData(); }}
                disabled={page === 1}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-xs text-text-primary px-2">Page {page} of {totalPages}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => { setPage(page + 1); loadData(); }}
                disabled={page >= totalPages}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Create Campaign Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowCreateModal(false)}>
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-xl dark:border-neutral-800" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-text-primary">Create New Campaign</h2>
              <button onClick={() => setShowCreateModal(false)} className="p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
                <MoreHorizontal className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400 mb-4 text-sm">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Brand *</label>
                  <select
                    required
                    value={formData.brand_id}
                    onChange={(e) => setFormData({ ...formData, brand_id: e.target.value })}
                    className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500"
                  >
                    <option value="">Select a brand</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Category</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500"
                  >
                    <option value="">Select a category (optional)</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Title *</label>
                <Input
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Campaign title"
                  className="bg-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as CreateCampaignInput["status"] })}
                    className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500"
                  >
                    {["draft", "pending_approval", "published"].map((s) => (
                      <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Budget</label>
                  <Input
                    type="number"
                    min="0"
                    step="1"
                    value={formData.budget_total}
                    onChange={(e) => setFormData({ ...formData, budget_total: Number(e.target.value) })}
                    placeholder="0"
                    className="bg-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Start Date</label>
                  <Input
                    type="date"
                    value={formData.start_date ? formData.start_date.split("T")[0] : ""}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value ? new Date(e.target.value).toISOString() : "" })}
                    className="bg-input"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">End Date</label>
                  <Input
                    type="date"
                    value={formData.end_date ? formData.end_date.split("T")[0] : ""}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value ? new Date(e.target.value).toISOString() : "" })}
                    className="bg-input"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Description</label>
                <textarea
                  value={formData.description ?? ""}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500"
                  placeholder="Campaign description"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border-subtle">
                <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={creating}>
                  {creating ? "Creating…" : "Create Campaign"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ChevronLeft(props: React.SVGProps<SVGSVGElement>) {
  return <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>;
}
function ChevronRight(props: React.SVGProps<SVGSVGElement>) {
  return <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>;
}