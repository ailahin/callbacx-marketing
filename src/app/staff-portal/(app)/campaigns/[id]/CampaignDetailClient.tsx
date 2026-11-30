"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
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
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  MailIcon,
  PlayIcon,
  ShieldIcon,
  UsersIcon,
  DocumentIcon,
  TrendingUpIcon,
  UserIcon,
  TargetIcon,
  EyeIcon,
  DollarSignIcon,
  MoreHorizontal,
  Edit,
  Trash2,
  Download,
  Share2,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { updateCampaign, deleteCampaign, updateCampaignStatus, getBrandsForSelect, getCategoriesForSelect, UpdateCampaignInput } from "../action";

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

const STATUS_TRANSITIONS: Record<string, string[]> = {
  draft: ["pending_approval", "archived"],
  pending_approval: ["published", "draft", "archived"],
  published: ["active", "draft", "archived"],
  active: ["paused", "completed", "cancelled"],
  paused: ["active", "cancelled"],
  completed: ["archived"],
  cancelled: ["archived"],
  archived: [],
};

interface Campaign {
  id: string;
  title: string;
  description: string | null;
  brief: string | null;
  status: string;
  budget_total: number;
  budget_currency: string;
  brand_id: string;
  brand: { id: string; name: string; legal_name: string | null; trade_name: string | null; website_url: string | null; verification_status: string } | null;
  category: { id: string; name: string; slug: string } | null;
  niches: Array<{ campaign_niche: { id: string; name: string; slug: string } }>;
  objective: string | null;
  target_audience: Record<string, unknown>;
  compensation_model: string;
  payment_terms: string | null;
  start_date: string | null;
  end_date: string | null;
  application_deadline: string | null;
  location_requirements: Record<string, unknown>;
  platform_requirements: string[];
  visibility: string;
  approval_required: boolean;
  approved_at: string | null;
  approved_by: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  requirements: Array<{ id: string; requirement: string; is_mandatory: boolean; order_index: number }>;
  deliverables: Array<{ id: string; title: string; description: string | null; deliverable_type: string; platform: string; due_date: string | null; requirements: Record<string, unknown>; is_required: boolean }>;
  budget_allocations: Array<{ id: string; allocation_type: string; amount: number; currency: string; description: string | null }>;
  media: Array<{ id: string; storage_path: string; media_kind: string; title: string | null; alt_text: string | null }>;
}

interface CampaignDetailClientProps {
  initialCampaign: Campaign;
  adminId: string;
}

export function CampaignDetailClient({ initialCampaign, adminId }: CampaignDetailClientProps) {
  const router = useRouter();
  const [campaign, setCampaign] = React.useState<Campaign>(initialCampaign);
  const [showEditModal, setShowEditModal] = React.useState(false);
  const [editing, setEditing] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [updatingStatus, setUpdatingStatus] = React.useState<string | null>(null);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [brands, setBrands] = React.useState<Array<{ id: string; name: string }>>([]);
  const [categories, setCategories] = React.useState<Array<{ id: string; name: string }>>([]);
  const [formData, setFormData] = React.useState<UpdateCampaignInput>({});

  React.useEffect(() => {
    loadDropdowns();
    initializeForm();
  }, []);

  function initializeForm() {
    setFormData({
      id: campaign.id,
      brand_id: campaign.brand_id,
      title: campaign.title,
      description: campaign.description ?? "",
      brief: campaign.brief ?? "",
      category_id: campaign.category?.id ?? "",
      status: campaign.status,
      objective: campaign.objective ?? "",
      target_audience: campaign.target_audience ?? {},
      budget_total: campaign.budget_total,
      budget_currency: campaign.budget_currency,
      compensation_model: campaign.compensation_model,
      payment_terms: campaign.payment_terms ?? "",
      start_date: campaign.start_date ? campaign.start_date.split("T")[0] : "",
      end_date: campaign.end_date ? campaign.end_date.split("T")[0] : "",
      application_deadline: campaign.application_deadline ? campaign.application_deadline.split("T")[0] : "",
      location_requirements: campaign.location_requirements ?? {},
      platform_requirements: campaign.platform_requirements ?? [],
      visibility: campaign.visibility,
      approval_required: campaign.approval_required,
    });
  }

  async function loadDropdowns() {
    try {
      const [brandsResult, categoriesResult] = await Promise.all([
        getBrandsForSelect(),
        getCategoriesForSelect(),
      ]);
      setBrands(brandsResult.data ?? []);
      setCategories(categoriesResult.data ?? []);
    } catch (err) {
      // Silently fail dropdown loading
    }
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setEditing(true);

    try {
      const submitData = {
        ...formData,
        start_date: formData.start_date ? new Date(formData.start_date).toISOString() : null,
        end_date: formData.end_date ? new Date(formData.end_date).toISOString() : null,
        application_deadline: formData.application_deadline ? new Date(formData.application_deadline).toISOString() : null,
      };
      const result = await updateCampaign(submitData);
      if (result.error) {
        setFormError(result.error);
      } else {
        setShowEditModal(false);
        // Refresh campaign data
        const { getCampaign } = await import("../action");
        const fresh = await getCampaign(campaign.id);
        if (fresh.data) {
          setCampaign(fresh.data);
          initializeForm();
        }
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to update campaign");
    } finally {
      setEditing(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this campaign? This cannot be undone.")) return;
    setDeleting(true);

    try {
      const result = await deleteCampaign(campaign.id);
      if (result.error) {
        setFormError(result.error);
      } else {
        router.push("/staff-portal/campaigns");
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to delete campaign");
    } finally {
      setDeleting(false);
    }
  }

  async function handleStatusChange(newStatus: string) {
    setUpdatingStatus(newStatus);
    try {
      const result = await updateCampaignStatus(campaign.id, newStatus, adminId);
      if (result.error) {
        setFormError(result.error);
      } else {
        const { getCampaign } = await import("../action");
        const fresh = await getCampaign(campaign.id);
        if (fresh.data) {
          setCampaign(fresh.data);
          initializeForm();
        }
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setUpdatingStatus(null);
    }
  }

  const availableTransitions = STATUS_TRANSITIONS[campaign.status] ?? [];

  const metrics = [
    { name: "Creators", value: campaign.deliverables?.length ?? 0, change: "—", positive: true },
    { name: "Deliverables", value: campaign.deliverables?.filter(d => d.is_required).length ?? 0, change: "—", positive: true },
    { name: "Budget Allocations", value: campaign.budget_allocations?.length ?? 0, change: "—", positive: true },
    { name: "Media Assets", value: campaign.media?.length ?? 0, change: "—", positive: true },
  ];

  return (
    <div className="space-y-8">
      <PageHero
        title={`Campaign: ${campaign.title}`}
        description={`Campaign details for ${campaign.brand?.name ?? "Unknown Brand"}. Status: ${STATUS_LABELS[campaign.status] ?? campaign.status}`}
        imagePosition="none"
        cta={{
          label: "Back to Campaigns",
          href: "/staff-portal/campaigns",
        }}
      />

      {/* Campaign Info Header */}
      <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <h1 className="text-xl font-bold text-text-primary">{campaign.title}</h1>
            <p className="text-text-secondary mt-1">
              <span className="text-brand-600 dark:text-brand-400 font-medium">{campaign.brand?.name ?? "Unknown Brand"}</span>
              {campaign.category && (
                <>
                  &nbsp;·&nbsp;
                  <span className="text-text-primary font-medium">{campaign.category.name}</span>
                </>
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={cn("px-3 py-1 rounded-full text-xs font-medium", STATUS_COLORS[campaign.status])}>
              {STATUS_LABELS[campaign.status] ?? campaign.status}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-medium bg-brand-50 dark:bg-brand-950/10 text-brand-600 dark:text-brand-400 border border-brand-100 dark:border-brand-900/20">
              {campaign.budget_currency} {campaign.budget_total.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setShowEditModal(true);
                initializeForm();
              }}
            >
              <Edit className="h-4 w-4 mr-1" /> Edit
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                const csvData = [campaign];
                import("@/components/admin/export").then(({ exportCampaignsToCsv }) => {
                  exportCampaignsToCsv(csvData, `campaign-${campaign.id}`);
                });
              }}
            >
              <Download className="h-4 w-4 mr-1" /> Export CSV
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <span className="flex items-center gap-1">
                <span className="h-4 w-4 inline">🖨️</span> Print
              </span>
            </Button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="rounded-xl border border-border-subtle bg-neutral-50/50 dark:bg-neutral-800/30 p-4 dark:border-neutral-800">
            <p className="text-xs font-medium text-text-tertiary uppercase tracking-wider mb-2">Status</p>
            <p className="text-sm text-text-primary">
              <span className={cn("font-medium", STATUS_COLORS[campaign.status])}>
                {STATUS_LABELS[campaign.status] ?? campaign.status}
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-border-subtle bg-neutral-50/50 dark:bg-neutral-800/30 p-4 dark:border-neutral-800">
            <p className="text-xs font-medium text-text-tertiary uppercase tracking-wider mb-2">Budget</p>
            <p className="text-sm text-text-primary">{campaign.budget_currency} {campaign.budget_total.toLocaleString()}</p>
          </div>
          <div className="rounded-xl border border-border-subtle bg-neutral-50/50 dark:bg-neutral-800/30 p-4 dark:border-neutral-800">
            <p className="text-xs font-medium text-text-tertiary uppercase tracking-wider mb-2">Start Date</p>
            <p className="text-sm text-text-primary">{campaign.start_date ? new Date(campaign.start_date).toLocaleDateString() : "Not set"}</p>
          </div>
          <div className="rounded-xl border border-border-subtle bg-neutral-50/50 dark:bg-neutral-800/30 p-4 dark:border-neutral-800">
            <p className="text-xs font-medium text-text-tertiary uppercase tracking-wider mb-2">End Date</p>
            <p className="text-sm text-text-primary">{campaign.end_date ? new Date(campaign.end_date).toLocaleDateString() : "Not set"}</p>
          </div>
        </div>
      </div>

      {/* Status Workflow */}
      {availableTransitions.length > 0 && (
        <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
          <h3 className="text-sm font-semibold text-text-primary mb-4">Status Workflow</h3>
          <div className="flex flex-wrap gap-2">
            {availableTransitions.map((status) => (
              <Button
                key={status}
                variant="outline"
                size="sm"
                onClick={() => handleStatusChange(status)}
                disabled={updatingStatus === status}
                className={cn(
                  updatingStatus === status && "opacity-50",
                  status === "active" && "bg-sage-50 text-sage-700 border-sage-200 dark:bg-sage-900/20 dark:text-sage-400 dark:border-sage-900",
                  status === "paused" && "bg-neutral-50 text-neutral-700 border-neutral-200 dark:bg-neutral-800/30 dark:text-neutral-400 dark:border-neutral-800",
                  status === "completed" && "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-900",
                  status === "cancelled" && "bg-error-50 text-error-700 border-error-200 dark:bg-error-900/20 dark:text-error-400 dark:border-error-900",
                  status === "published" && "bg-brand-50 text-brand-700 border-brand-200 dark:bg-brand-950/20 dark:text-brand-400 dark:border-brand-900",
                  status === "draft" && "bg-accent-50 text-accent-700 border-accent-200 dark:bg-accent-900/20 dark:text-accent-400 dark:border-accent-900",
                )}
              >
                {updatingStatus === status ? (
                  <>
                    <svg className="animate-spin h-4 w-4 mr-1" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    {STATUS_LABELS[status]}
                  </>
                ) : (
                  STATUS_LABELS[status]
                )}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Key Metrics */}
      <SectionTitle title="Campaign Overview" textAlign="left" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m) => {
          let metricIcon: React.ReactNode;
          if (m.name === "Creators") metricIcon = <UsersIcon className="h-5 w-5" />;
          else if (m.name === "Deliverables") metricIcon = <TargetIcon className="h-5 w-5" />;
          else if (m.name === "Budget Allocations") metricIcon = <DollarSignIcon className="h-5 w-5" />;
          else metricIcon = <EyeIcon className="h-5 w-5" />;

          return (
            <StatsCard
              key={m.name}
              title={m.name}
              value={m.value}
              icon={metricIcon}
              color="brand"
            />
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          {(campaign.description || campaign.brief) && (
            <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
              <h3 className="text-sm font-semibold text-text-primary mb-3">Description</h3>
              <div className="prose prose-sm dark:prose-invert max-w-none text-text-secondary">
                {campaign.description && <p>{campaign.description}</p>}
                {campaign.brief && <p className="mt-2"><strong>Brief:</strong> {campaign.brief}</p>}
              </div>
            </div>
          )}

          {/* Target Audience */}
          {campaign.target_audience && Object.keys(campaign.target_audience).length > 0 && (
            <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
              <h3 className="text-sm font-semibold text-text-primary mb-3">Target Audience</h3>
              <pre className="text-xs text-text-secondary bg-neutral-50/50 dark:bg-neutral-800/30 p-4 rounded-xl overflow-x-auto">
                {JSON.stringify(campaign.target_audience, null, 2)}
              </pre>
            </div>
          )}

          {/* Deliverables */}
          {campaign.deliverables && campaign.deliverables.length > 0 && (
            <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-sm dark:border-neutral-800 overflow-hidden">
              <div className="border-b border-border-subtle dark:border-neutral-800 p-6">
                <h3 className="text-sm font-semibold text-text-primary">Deliverables</h3>
              </div>
              <div className="overflow-x-auto">
                <DataTable
                  columns={[
                    { key: "title", label: "Title", sortable: true },
                    { key: "deliverable_type", label: "Type", sortable: true, width: "120px" },
                    { key: "platform", label: "Platform", sortable: true, width: "120px" },
                    { key: "due_date", label: "Due Date", sortable: true, width: "120px", format: (v) => v ? new Date(String(v)).toLocaleDateString() : "—" },
                    { key: "is_required", label: "Required", sortable: true, width: "90px", format: (v) => v ? "Yes" : "No" },
                  ]}
                  data={campaign.deliverables as unknown as Record<string, unknown>[]}
                  emptyMessage="No deliverables"
                />
              </div>
            </div>
          )}

          {/* Budget Allocations */}
          {campaign.budget_allocations && campaign.budget_allocations.length > 0 && (
            <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-sm dark:border-neutral-800 overflow-hidden">
              <div className="border-b border-border-subtle dark:border-neutral-800 p-6">
                <h3 className="text-sm font-semibold text-text-primary">Budget Allocations</h3>
              </div>
              <div className="overflow-x-auto">
                <DataTable
                  columns={[
                    { key: "allocation_type", label: "Type", sortable: true },
                    { key: "amount", label: "Amount", sortable: true, width: "140px", format: (v) => `${(v as any)?.currency ?? "USD"} ${Number(v).toLocaleString()}` },
                    { key: "description", label: "Description", sortable: true },
                  ]}
                  data={campaign.budget_allocations as unknown as Record<string, unknown>[]}
                  emptyMessage="No budget allocations"
                />
              </div>
            </div>
          )}

          {/* Requirements */}
          {campaign.requirements && campaign.requirements.length > 0 && (
            <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
              <h3 className="text-sm font-semibold text-text-primary mb-3">Requirements</h3>
              <ol className="space-y-2">
                {campaign.requirements
                  .sort((a, b) => a.order_index - b.order_index)
                  .map((req) => (
                    <li key={req.id} className="flex items-start gap-3 text-sm text-text-secondary">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 flex items-center justify-center text-xs font-medium">
                        {req.order_index + 1}
                      </span>
                      <span>{req.requirement} {req.is_mandatory && <span className="ml-2 text-xs text-error-600 dark:text-error-400">(Required)</span>}</span>
                    </li>
                  ))}
              </ol>
            </div>
          )}
        </div>

        {/* Right Sidebar: Quick Actions & Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
            <h3 className="text-sm font-semibold text-text-primary mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Button
                variant="outline"
                onClick={() => {
                  const csvData = [campaign];
                  import("@/components/admin/export").then(({ exportCampaignsToCsv }) => {
                    exportCampaignsToCsv(csvData, `campaign-${campaign.id}`);
                  });
                }}
                className="w-full text-left justify-start gap-2"
              >
                <Download className="h-4 w-4" /> Download Excel (CSV)
              </Button>
              <Button
                variant="outline"
                onClick={() => window.print()}
                className="w-full text-left justify-start gap-2"
              >
                <span className="h-4 w-4 inline">🖨️</span> Generate PDF Report
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  window.location.href = `mailto:hello@callbacxmarketing.com?subject=Campaign Report: ${campaign.title}`;
                }}
                className="w-full text-left justify-start gap-2"
              >
                <MailIcon className="h-4 w-4" /> Email Report to Brand
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
            <h3 className="text-sm font-semibold text-text-primary mb-4">Campaign Info</h3>
            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Brand</dt>
                <dd className="text-text-primary mt-1">{campaign.brand?.name ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Category</dt>
                <dd className="text-text-primary mt-1">{campaign.category?.name ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Niches</dt>
                <dd className="text-text-primary mt-1">
                  {campaign.niches.length > 0 ? (
                    <span className="flex flex-wrap gap-1">
                      {campaign.niches.map((n) => (
                        <span key={n.campaign_niche.id} className="px-2 py-0.5 rounded text-xs bg-brand-50 dark:bg-brand-950/20 text-brand-600 dark:text-brand-400">
                          {n.campaign_niche.name}
                        </span>
                      ))}
                    </span>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Visibility</dt>
                <dd className="text-text-primary mt-1 capitalize">{campaign.visibility}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Compensation Model</dt>
                <dd className="text-text-primary mt-1">{campaign.compensation_model.replace("_", " ")}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Created</dt>
                <dd className="text-text-primary mt-1">{new Date(campaign.created_at).toLocaleDateString()}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Last Updated</dt>
                <dd className="text-text-primary mt-1">{new Date(campaign.updated_at).toLocaleDateString()}</dd>
              </div>
              {campaign.approved_at && (
                <div>
                  <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Approved</dt>
                  <dd className="text-text-primary mt-1">{new Date(campaign.approved_at).toLocaleDateString()}</dd>
                </div>
              )}
            </dl>
          </div>

          <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
            <h3 className="text-sm font-semibold text-text-primary mb-4">Danger Zone</h3>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
              className="w-full text-left justify-start gap-2"
            >
              {deleting ? "Deleting…" : (<> <Trash2 className="h-4 w-4" /> Delete Campaign </>)}
            </Button>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={() => setShowEditModal(false)}>
          <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-xl dark:border-neutral-800" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6 sticky top-0 bg-surface dark:bg-neutral-800 pb-4 z-10">
              <h2 className="text-lg font-semibold text-text-primary">Edit Campaign</h2>
              <button onClick={() => setShowEditModal(false)} className="p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400 mb-4 text-sm">
                {formError}
              </div>
            )}

            <form onSubmit={handleUpdate} className="space-y-4">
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
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                    className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500"
                  >
                    {["draft", "pending_approval", "published", "active", "paused", "completed", "cancelled", "archived"].map((s) => (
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

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Start Date</label>
                  <Input
                    type="date"
                    value={formData.start_date ?? ""}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    className="bg-input"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">End Date</label>
                  <Input
                    type="date"
                    value={formData.end_date ?? ""}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    className="bg-input"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Application Deadline</label>
                  <Input
                    type="date"
                    value={formData.application_deadline ?? ""}
                    onChange={(e) => setFormData({ ...formData, application_deadline: e.target.value })}
                    className="bg-input"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Compensation Model</label>
                  <select
                    value={formData.compensation_model}
                    onChange={(e) => setFormData({ ...formData, compensation_model: e.target.value })}
                    className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500"
                  >
                    <option value="negotiable">Negotiable</option>
                    <option value="fixed_fee">Fixed Fee</option>
                    <option value="performance_based">Performance Based</option>
                    <option value="revenue_share">Revenue Share</option>
                    <option value="product_only">Product Only</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Visibility</label>
                  <select
                    value={formData.visibility}
                    onChange={(e) => setFormData({ ...formData, visibility: e.target.value as any })}
                    className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500"
                  >
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                    <option value="invite_only">Invite Only</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500"
                  placeholder="Campaign description"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Brief</label>
                <textarea
                  value={formData.brief}
                  onChange={(e) => setFormData({ ...formData, brief: e.target.value })}
                  rows={3}
                  className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500"
                  placeholder="Campaign brief for creators"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Objective</label>
                <textarea
                  value={formData.objective}
                  onChange={(e) => setFormData({ ...formData, objective: e.target.value })}
                  rows={2}
                  className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500"
                  placeholder="Campaign objective"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Payment Terms</label>
                <Input
                  value={formData.payment_terms}
                  onChange={(e) => setFormData({ ...formData, payment_terms: e.target.value })}
                  placeholder="e.g., Net 30"
                  className="bg-input"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="approval_required"
                  checked={formData.approval_required}
                  onChange={(e) => setFormData({ ...formData, approval_required: e.target.checked })}
                  className="h-4 w-4 rounded border-border-subtle text-brand-600 focus:ring-brand-500"
                />
                <label htmlFor="approval_required" className="text-sm text-text-secondary">
                  Require approval before publishing
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-border-subtle">
                <Button type="button" variant="outline" onClick={() => setShowEditModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={editing}>
                  {editing ? "Saving…" : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}