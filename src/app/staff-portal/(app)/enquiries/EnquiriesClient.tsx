"use client";

import * as React from "react";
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
import { Badge } from "@/components/ui/Badge";
import {
  MailIcon,
  ShieldIcon,
  UsersIcon,
  UserIcon,
  DocumentIcon,
  Search,
  Filter,
  ChevronDown,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  MessageSquare,
  UserPlus,
  ArrowRight,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  listInfluencerEnquiries,
  listBrandEnquiries,
  updateInfluencerEnquiry,
  updateBrandEnquiry,
  getEnquiryStats,
  getStaffForAssignment,
  InfluencerEnquiry,
  BrandEnquiry,
  EnquiryStatus,
  EnquiryPriority,
} from "./action";
import type { GeneralEnquiry } from "@/lib/general-enquiries";

const STATUS_COLORS: Record<string, string> = {
  new: "bg-brand-100 text-brand-700 dark:bg-brand-950/20 dark:text-brand-400",
  reviewing: "bg-warning-100 text-warning-700 dark:bg-warning-900/20 dark:text-warning-400",
  contacted: "bg-accent-100 text-accent-700 dark:bg-accent-900/20 dark:text-accent-400",
  qualified: "bg-sage-100 text-sage-700 dark:bg-sage-900/20 dark:text-sage-400",
  converted: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400",
  spam: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800/20 dark:text-neutral-400",
  archived: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800/20 dark:text-neutral-400",
};

const STATUS_LABELS: Record<string, string> = {
  new: "New",
  reviewing: "Reviewing",
  contacted: "Contacted",
  qualified: "Qualified",
  converted: "Converted",
  spam: "Spam",
  archived: "Archived",
};

const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800/20 dark:text-neutral-400",
  normal: "bg-brand-100 text-brand-700 dark:bg-brand-950/20 dark:text-brand-400",
  high: "bg-warning-100 text-warning-700 dark:bg-warning-900/20 dark:text-warning-400",
  urgent: "bg-error-100 text-error-700 dark:bg-error-900/20 dark:text-error-400",
};

const PRIORITY_LABELS: Record<string, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
};

const STATUS_OPTIONS = [
  { value: "all", label: "All", count: 0 },
  { value: "new", label: "New", count: 0 },
  { value: "reviewing", label: "Reviewing", count: 0 },
  { value: "contacted", label: "Contacted", count: 0 },
  { value: "qualified", label: "Qualified", count: 0 },
  { value: "converted", label: "Converted", count: 0 },
  { value: "spam", label: "Spam", count: 0 },
  { value: "archived", label: "Archived", count: 0 },
];

const PRIORITY_OPTIONS = [
  { value: "all", label: "All Priorities", count: 0 },
  { value: "urgent", label: "Urgent", count: 0 },
  { value: "high", label: "High", count: 0 },
  { value: "normal", label: "Normal", count: 0 },
  { value: "low", label: "Low", count: 0 },
];

const TYPE_OPTIONS = [
  { value: "all", label: "All Types" },
  { value: "influencer", label: "Influencers" },
  { value: "brand", label: "Brands" },
  { value: "general", label: "General" },
];

interface EnquiriesClientState {
  // Influencer enquiries
  infEnquiries: InfluencerEnquiry[];
  infLoading: boolean;
  infError: string | null;
  infTotal: number;
  infPage: number;
  // Brand enquiries
  brandEnquiries: BrandEnquiry[];
  brandLoading: boolean;
  brandError: string | null;
  brandTotal: number;
  brandPage: number;
  // General enquiries
  genEnquiries: GeneralEnquiry[];
  genLoading: boolean;
  genError: string | null;
  genTotal: number;
  genPage: number;
  // Filters
  activeTab: "influencer" | "brand" | "general";
  searchQuery: string;
  statusFilter: string;
  priorityFilter: string;
  // Modals
  showDetailModal: boolean;
  selectedEnquiry: (InfluencerEnquiry | BrandEnquiry | GeneralEnquiry) | null;
  enquiryType: "influencer" | "brand" | "general" | null;
  // Assignment
  staff: Array<{ id: string; full_name: string; email: string }>;
  // Stats
  stats: any;
}

interface EnquiriesClientProps {
  adminId: string;
  adminName: string;
}

export function EnquiriesClient({ adminId, adminName }: EnquiriesClientProps) {
  const [state, setState] = React.useState<EnquiriesClientState>({
    infEnquiries: [],
    infLoading: true,
    infError: null,
    infTotal: 0,
    infPage: 1,
    brandEnquiries: [],
    brandLoading: true,
    brandError: null,
    brandTotal: 0,
    brandPage: 1,
    genEnquiries: [],
    genLoading: true,
    genError: null,
    genTotal: 0,
    genPage: 1,
    activeTab: "influencer",
    searchQuery: "",
    statusFilter: "all",
    priorityFilter: "all",
    showDetailModal: false,
    selectedEnquiry: null,
    enquiryType: null,
    staff: [],
    stats: null,
  });

  const pageSize = 25;

  React.useEffect(() => {
    loadData({
      tab: state.activeTab,
      searchQuery: state.searchQuery,
      statusFilter: state.statusFilter,
      priorityFilter: state.priorityFilter,
      infPage: state.infPage,
      brandPage: state.brandPage,
      genPage: state.genPage,
    });
    loadStaff();
  }, []);

  interface LoadDataParams {
    tab: "influencer" | "brand" | "general";
    searchQuery: string;
    statusFilter: string;
    priorityFilter: string;
    infPage: number;
    brandPage: number;
    genPage: number;
  }

  async function loadData(params: LoadDataParams) {
    const { tab, searchQuery, statusFilter, priorityFilter, infPage, brandPage, genPage } = params;
    setState((prev) => ({
      ...prev,
      [tab === "influencer" ? "infLoading" : tab === "brand" ? "brandLoading" : "genLoading"]: true,
      [tab === "influencer" ? "infError" : tab === "brand" ? "brandError" : "genError"]: null,
    }));

    try {
      if (tab === "general") {
        const res = await fetch("/api/general-enquiries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            search: searchQuery,
            status: statusFilter !== "all" ? statusFilter : undefined,
            priority: priorityFilter !== "all" ? priorityFilter : undefined,
            limit: pageSize,
            offset: (genPage - 1) * pageSize,
          }),
        });
        if (!res.ok) throw new Error("Failed to load general enquiries");
        const data = await res.json();
        setState((prev) => ({
          ...prev,
          genEnquiries: data.enquiries ?? [],
          genTotal: data.total ?? 0,
          genLoading: false,
        }));
      } else {
        const [enquiriesResult, statsResult] = await Promise.all([
          tab === "influencer"
            ? listInfluencerEnquiries({
                search: searchQuery,
                status: statusFilter !== "all" ? statusFilter as EnquiryStatus : undefined,
                priority: priorityFilter !== "all" ? priorityFilter as EnquiryPriority : undefined,
                limit: pageSize,
                offset: (tab === "influencer" ? infPage : brandPage - 1) * pageSize,
              })
            : listBrandEnquiries({
                search: searchQuery,
                status: statusFilter !== "all" ? statusFilter as EnquiryStatus : undefined,
                priority: priorityFilter !== "all" ? priorityFilter as EnquiryPriority : undefined,
                limit: pageSize,
                offset: (tab === "influencer" ? infPage : brandPage - 1) * pageSize,
              }),
          getEnquiryStats(),
        ]);

        if (enquiriesResult.error) throw new Error(enquiriesResult.error);

        setState((prev) => {
          if (tab === "influencer") {
            return {
              ...prev,
              infEnquiries: enquiriesResult.data,
              infTotal: enquiriesResult.total,
              infLoading: false,
              stats: statsResult.data,
            };
          } else {
            return {
              ...prev,
              brandEnquiries: enquiriesResult.data,
              brandTotal: enquiriesResult.total,
              brandLoading: false,
              stats: statsResult.data,
            };
          }
        });
      }
    } catch (err) {
      setState((prev) => ({
        ...prev,
        [tab === "influencer" ? "infLoading" : tab === "brand" ? "brandLoading" : "genLoading"]: false,
        [tab === "influencer" ? "infError" : tab === "brand" ? "brandError" : "genError"]: err instanceof Error ? err.message : "Failed to load enquiries",
      }));
    }
  }

  async function loadStaff() {
    try {
      const result = await getStaffForAssignment();
      if (!result.error) {
        setState((prev) => ({ ...prev, staff: result.data }));
      }
    } catch (err) {
      // Silently fail staff loading
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setState((prev) => ({
      ...prev,
      infPage: 1,
      brandPage: 1,
    }));
    loadData({
      tab: state.activeTab,
      searchQuery: state.searchQuery,
      statusFilter: state.statusFilter,
      priorityFilter: state.priorityFilter,
      infPage: 1,
      brandPage: 1,
      genPage: 1,
    });
  }

  function handleFilterChange(filter: string) {
    setState((prev) => ({
      ...prev,
      statusFilter: filter,
      infPage: 1,
      brandPage: 1,
      genPage: 1,
    }));
    loadData({
      tab: state.activeTab,
      searchQuery: state.searchQuery,
      statusFilter: filter,
      priorityFilter: state.priorityFilter,
      infPage: 1,
      brandPage: 1,
      genPage: 1,
    });
  }

  function handlePriorityChange(filter: string) {
    setState((prev) => ({
      ...prev,
      priorityFilter: filter,
      infPage: 1,
      brandPage: 1,
      genPage: 1,
    }));
    loadData({
      tab: state.activeTab,
      searchQuery: state.searchQuery,
      statusFilter: state.statusFilter,
      priorityFilter: filter,
      infPage: 1,
      brandPage: 1,
      genPage: 1,
    });
  }

  function handleTabChange(tab: "influencer" | "brand" | "general") {
    setState((prev) => ({
      ...prev,
      activeTab: tab,
      infPage: 1,
      brandPage: 1,
      genPage: 1,
      searchQuery: "",
      statusFilter: "all",
      priorityFilter: "all",
    }));
    loadData({
      tab,
      searchQuery: "",
      statusFilter: "all",
      priorityFilter: "all",
      infPage: 1,
      brandPage: 1,
      genPage: 1,
    });
  }

  async function handleStatusChange(
    enquiry: InfluencerEnquiry | BrandEnquiry,
    newStatus: EnquiryStatus
  ) {
    const enquiryType = state.enquiryType;
    if (!enquiryType) return;

    try {
      if (enquiryType === "influencer") {
        const result = await updateInfluencerEnquiry(
          { id: enquiry.id, status: newStatus },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      } else {
        const result = await updateBrandEnquiry(
          { id: enquiry.id, status: newStatus },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      }
      closeDetailModal();
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update status");
    }
  }

  async function handlePriorityChangeEnquiry(
    enquiry: InfluencerEnquiry | BrandEnquiry,
    newPriority: EnquiryPriority
  ) {
    const enquiryType = state.enquiryType;
    if (!enquiryType) return;

    try {
      if (enquiryType === "influencer") {
        const result = await updateInfluencerEnquiry(
          { id: enquiry.id, priority: newPriority },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      } else {
        const result = await updateBrandEnquiry(
          { id: enquiry.id, priority: newPriority },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      }
      closeDetailModal();
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update priority");
    }
  }

  async function handleAssignmentChange(
    enquiry: InfluencerEnquiry | BrandEnquiry,
    assignedTo: string | null
  ) {
    const enquiryType = state.enquiryType;
    if (!enquiryType) return;

    try {
      if (enquiryType === "influencer") {
        const result = await updateInfluencerEnquiry(
          { id: enquiry.id, assigned_to: assignedTo },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      } else {
        const result = await updateBrandEnquiry(
          { id: enquiry.id, assigned_to: assignedTo },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      }
      closeDetailModal();
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to assign");
    }
  }

  async function handleAddNote(enquiry: InfluencerEnquiry | BrandEnquiry, note: string) {
    const enquiryType = state.enquiryType;
    if (!enquiryType || !note.trim()) return;

    try {
      if (enquiryType === "influencer") {
        const result = await updateInfluencerEnquiry(
          { id: enquiry.id, note: note.trim() },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      } else {
        const result = await updateBrandEnquiry(
          { id: enquiry.id, note: note.trim() },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      }
      closeDetailModal();
      loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to add note");
    }
  }

  function openDetailModal(enquiry: InfluencerEnquiry | BrandEnquiry | GeneralEnquiry, type: "influencer" | "brand" | "general") {
    setState((prev) => ({
      ...prev,
      showDetailModal: true,
      selectedEnquiry: enquiry,
      enquiryType: type,
    }));
  }

  function closeDetailModal() {
    setState((prev) => ({
      ...prev,
      showDetailModal: false,
      selectedEnquiry: null,
      enquiryType: null,
    }));
  }

  function handlePageChange(tab: "influencer" | "brand" | "general", delta: number) {
    const currentPage = tab === "influencer" ? state.infPage : tab === "brand" ? state.brandPage : state.genPage;
    const currentTotal = tab === "influencer" ? state.infTotal : tab === "brand" ? state.brandTotal : state.genTotal;
    const newPage = Math.max(1, Math.min(Math.ceil(currentTotal / pageSize), currentPage + delta));

    setState((prev) => {
      if (tab === "influencer") {
        return { ...prev, infPage: newPage };
      } else if (tab === "brand") {
        return { ...prev, brandPage: newPage };
      } else {
        return { ...prev, genPage: newPage };
      }
    });
    loadData({
      tab: state.activeTab,
      searchQuery: state.searchQuery,
      statusFilter: state.statusFilter,
      priorityFilter: state.priorityFilter,
      infPage: tab === "influencer" ? newPage : state.infPage,
      brandPage: tab === "brand" ? newPage : state.brandPage,
      genPage: tab === "general" ? newPage : state.genPage,
    });
  }

  const infStats = state.stats?.influencer ?? { total: 0, new: 0, reviewing: 0, qualified: 0, converted: 0 };
  const brandStats = state.stats?.brand ?? { total: 0, new: 0, reviewing: 0, qualified: 0, converted: 0 };
  const genStats = { total: state.genTotal, new: 0, reviewing: 0, qualified: 0, converted: 0 };

  const filteredStatusOptions = React.useMemo(() => {
    const baseStats = state.activeTab === "influencer" ? infStats : state.activeTab === "brand" ? brandStats : genStats;
    return STATUS_OPTIONS.map((opt) => {
      if (opt.value === "all") return { ...opt, count: baseStats.total };
      if (opt.value === "new") return { ...opt, count: baseStats.new };
      if (opt.value === "reviewing") return { ...opt, count: baseStats.reviewing };
      if (opt.value === "qualified") return { ...opt, count: baseStats.qualified };
      if (opt.value === "converted") return { ...opt, count: baseStats.converted };
      return { ...opt, count: 0 };
    });
  }, [state.activeTab, infStats, brandStats, genStats]);

  const currentEnquiries = state.activeTab === "influencer" ? state.infEnquiries : state.activeTab === "brand" ? state.brandEnquiries : state.genEnquiries;
  const currentLoading = state.activeTab === "influencer" ? state.infLoading : state.activeTab === "brand" ? state.brandLoading : state.genLoading;
  const currentError = state.activeTab === "influencer" ? state.infError : state.activeTab === "brand" ? state.brandError : state.genError;
  const currentTotal = state.activeTab === "influencer" ? state.infTotal : state.activeTab === "brand" ? state.brandTotal : state.genTotal;
  const currentPage = state.activeTab === "influencer" ? state.infPage : state.activeTab === "brand" ? state.brandPage : state.genPage;
  const totalPages = Math.ceil(currentTotal / pageSize) || 1;

  if (currentLoading && currentEnquiries.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2 text-text-secondary">
          <svg className="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Loading enquiries…</span>
        </div>
      </div>
    );
  }

  if (currentError) {
    return (
      <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400">
        {currentError}
        <Button variant="outline" size="sm" onClick={loadData} className="mt-3">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHero
        title="Enquiry Inbox"
        description="Manage influencer and brand enquiries - review, assign, and track all incoming requests."
        imagePosition="none"
      />

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title={state.activeTab === "influencer" ? "Influencer Enquiries" : state.activeTab === "brand" ? "Brand Enquiries" : "General Enquiries"}
          value={state.activeTab === "influencer" ? infStats.total : state.activeTab === "brand" ? brandStats.total : genStats.total}
          icon={state.activeTab === "influencer" ? <UserIcon className="h-5 w-5" /> : state.activeTab === "brand" ? <ShieldIcon className="h-5 w-5" /> : <MailIcon className="h-5 w-5" />}
          color="brand"
        />
        <StatsCard
          title="New"
          value={state.activeTab === "influencer" ? infStats.new : state.activeTab === "brand" ? brandStats.new : 0}
          icon={<MailIcon className="h-5 w-5" />}
          color="brand"
        />
        <StatsCard
          title="Reviewing"
          value={state.activeTab === "influencer" ? infStats.reviewing : state.activeTab === "brand" ? brandStats.reviewing : 0}
          icon={<UserPlus className="h-5 w-5" />}
          color="warning"
        />
        <StatsCard
          title="Qualified"
          value={state.activeTab === "influencer" ? infStats.qualified : state.activeTab === "brand" ? brandStats.qualified : 0}
          icon={<MessageSquare className="h-5 w-5" />}
          color="sage"
        />
      </div>

      {/* Tab Navigation */}
      <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-sm dark:border-neutral-800 overflow-hidden">
        <div className="border-b border-border-subtle dark:border-neutral-800">
          <nav className="flex" role="tablist">
            <button
              role="tab"
              aria-selected={state.activeTab === "influencer"}
              onClick={() => handleTabChange("influencer")}
              className={cn(
                "flex-1 px-6 py-4 text-sm font-medium border-b-2 transition-colors",
                state.activeTab === "influencer"
                  ? "border-brand-600 text-brand-600 dark:text-brand-400"
                  : "border-transparent text-text-secondary hover:text-text-primary"
              )}
            >
              <UserIcon className="h-4 w-4 inline mr-2" />
              Influencers ({infStats.total})
            </button>
            <button
              role="tab"
              aria-selected={state.activeTab === "brand"}
              onClick={() => handleTabChange("brand")}
              className={cn(
                "flex-1 px-6 py-4 text-sm font-medium border-b-2 transition-colors",
                state.activeTab === "brand"
                  ? "border-brand-600 text-brand-600 dark:text-brand-400"
                  : "border-transparent text-text-secondary hover:text-text-primary"
              )}
            >
              <ShieldIcon className="h-4 w-4 inline mr-2" />
              Brands ({brandStats.total})
            </button>
            <button
              role="tab"
              aria-selected={state.activeTab === "general"}
              onClick={() => handleTabChange("general")}
              className={cn(
                "flex-1 px-6 py-4 text-sm font-medium border-b-2 transition-colors",
                state.activeTab === "general"
                  ? "border-brand-600 text-brand-600 dark:text-brand-400"
                  : "border-transparent text-text-secondary hover:text-text-primary"
              )}
            >
              <MailIcon className="h-4 w-4 inline mr-2" />
              General ({genStats.total})
            </button>
          </nav>
        </div>

        <div className="p-6">
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <form onSubmit={handleSearch} className="relative flex-1">
              <Search className="h-4 w-4 absolute left-3 top-3.5 text-text-tertiary" />
              <Input
                type="search"
                placeholder={`Search ${state.activeTab} enquiries…`}
                value={state.searchQuery}
                onChange={(e) => setState({ ...state, searchQuery: e.target.value })}
                className="pl-9 pr-3 h-9 rounded-lg border border-border-subtle bg-input text-sm"
                maxLength="100"
              />
            </form>
            <div className="flex items-center gap-2 flex-wrap">
              <QuickFilter
                filters={filteredStatusOptions}
                activeFilter={state.statusFilter}
                onFilterChange={handleFilterChange}
                onClear={() => handleFilterChange("all")}
              />
              <QuickFilter
                filters={PRIORITY_OPTIONS}
                activeFilter={state.priorityFilter}
                onFilterChange={handlePriorityChange}
                onClear={() => handlePriorityChange("all")}
              />
              <ExportButton
                data={currentEnquiries.map((e) => {
                  if (state.activeTab === "general") {
                    return {
                      id: e.id,
                      name: e.fullName,
                      email: e.email,
                      status: "new",
                      priority: "normal",
                      created_at: e.createdAt,
                    };
                  }
                  return {
                    id: e.id,
                    name: "name" in e ? e.name : e.company_name,
                    email: e.email,
                    status: e.status,
                    priority: e.priority,
                    created_at: e.created_at,
                  };
                })}
                filename={`${state.activeTab}-enquiries`}
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <DataTable
              columns={state.activeTab === "influencer" ? [
                { key: "name", label: "Name", sortable: true, width: "180px" },
                { key: "email", label: "Email", sortable: true, width: "220px" },
                { key: "platform", label: "Platform", sortable: true, width: "120px" },
                { key: "niche", label: "Niche", sortable: true, width: "140px" },
                {
                  key: "status",
                  label: "Status",
                  sortable: true,
                  width: "130px",
                  format: (value) => (
                    <Badge variant="default" className={cn(STATUS_COLORS[value as string])}>
                      {STATUS_LABELS[value as string] ?? value}
                    </Badge>
                  ),
                },
                {
                  key: "priority",
                  label: "Priority",
                  sortable: true,
                  width: "100px",
                  format: (value) => (
                    <Badge variant="default" className={cn(PRIORITY_COLORS[value as string])}>
                      {PRIORITY_LABELS[value as string] ?? value}
                    </Badge>
                  ),
                },
                { key: "assigned_name", label: "Assigned", sortable: true, width: "140px", format: (v) => v ?? "—" },
                { key: "created_at", label: "Received", sortable: true, width: "130px", format: (v) => new Date(String(v)).toLocaleDateString() },
              ] : state.activeTab === "brand" ? [
                { key: "company_name", label: "Company", sortable: true, width: "180px" },
                { key: "contact_name", label: "Contact", sortable: true, width: "150px" },
                { key: "email", label: "Email", sortable: true, width: "220px" },
                { key: "industry", label: "Industry", sortable: true, width: "140px" },
                {
                  key: "status",
                  label: "Status",
                  sortable: true,
                  width: "130px",
                  format: (value) => (
                    <Badge variant="default" className={cn(STATUS_COLORS[value as string])}>
                      {STATUS_LABELS[value as string] ?? value}
                    </Badge>
                  ),
                },
                {
                  key: "priority",
                  label: "Priority",
                  sortable: true,
                  width: "100px",
                  format: (value) => (
                    <Badge variant="default" className={cn(PRIORITY_COLORS[value as string])}>
                      {PRIORITY_LABELS[value as string] ?? value}
                    </Badge>
                  ),
                },
                { key: "assigned_name", label: "Assigned", sortable: true, width: "140px", format: (v) => v ?? "—" },
                { key: "created_at", label: "Received", sortable: true, width: "130px", format: (v) => new Date(String(v)).toLocaleDateString() },
              ] : [
                { key: "fullName", label: "Name", sortable: true, width: "200px" },
                { key: "email", label: "Email", sortable: true, width: "220px" },
                { key: "message", label: "Message", sortable: true, width: "300px", format: (v) => String(v ?? "") },
                { key: "status", label: "Status", sortable: true, width: "120px", format: () => <span className="text-xs text-text-secondary">new</span> },
                { key: "priority", label: "Priority", sortable: true, width: "100px", format: () => <span className="text-xs text-text-secondary">normal</span> },
                { key: "created_at", label: "Received", sortable: true, width: "130px", format: (v) => new Date(String(v)).toLocaleDateString() },
              ]}
              data={currentEnquiries as unknown as Record<string, unknown>[]}
              loading={currentLoading}
              onRowClick={(row) => {
                const enquiry = currentEnquiries.find(
                  (e) => e.id === row.id
                );
                if (enquiry) {
                  openDetailModal(enquiry, state.activeTab);
                }
              }}
              emptyMessage={`No ${state.activeTab} enquiries found`}
            />
          </div>

          {totalPages > 1 && (
            <div className="border-t border-border-subtle dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/30 px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-4">
              <span className="text-xs text-text-secondary">
                Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, currentTotal)} of {currentTotal}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(state.activeTab, -1)}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs text-text-primary px-2">Page {currentPage} of {totalPages}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(state.activeTab, 1)}
                  disabled={currentPage >= totalPages}
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      {state.showDetailModal && state.selectedEnquiry && state.enquiryType && (
        <EnquiryDetailModal
          enquiry={state.selectedEnquiry}
          type={state.enquiryType}
          staff={state.staff}
          onClose={closeDetailModal}
          onStatusChange={handleStatusChange}
          onPriorityChange={handlePriorityChangeEnquiry}
          onAssignmentChange={handleAssignmentChange}
          onAddNote={handleAddNote}
        />
      )}
    </div>
  );
}

// Enquiry Detail Modal Component
function EnquiryDetailModal({
  enquiry,
  type,
  staff,
  onClose,
  onStatusChange,
  onPriorityChange,
  onAssignmentChange,
  onAddNote,
}: {
  enquiry: InfluencerEnquiry | BrandEnquiry | GeneralEnquiry;
  type: "influencer" | "brand" | "general";
  staff: Array<{ id: string; full_name: string; email: string }>;
  onClose: () => void;
  onStatusChange: (enquiry: InfluencerEnquiry | BrandEnquiry, status: EnquiryStatus) => void;
  onPriorityChange: (enquiry: InfluencerEnquiry | BrandEnquiry, priority: EnquiryPriority) => void;
  onAssignmentChange: (enquiry: InfluencerEnquiry | BrandEnquiry, assignedTo: string | null) => void;
  onAddNote: (enquiry: InfluencerEnquiry | BrandEnquiry, note: string) => void;
}) {
  const [noteText, setNoteText] = React.useState("");

  const isInfluencer = type === "influencer";
  const isBrand = type === "brand";
  const isGeneral = type === "general";
  const e = enquiry as InfluencerEnquiry | BrandEnquiry | GeneralEnquiry;

  const availableStatuses: EnquiryStatus[] = ["new", "reviewing", "contacted", "qualified", "converted", "spam", "archived"];
  const availablePriorities: EnquiryPriority[] = ["low", "normal", "high", "urgent"];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-xl dark:border-neutral-800" onClick={(evt) => evt.stopPropagation()}>
        <div className="flex items-center justify-between mb-6 sticky top-0 bg-surface dark:bg-neutral-800 pb-4 z-10">
          <div>
            <h2 className="text-lg font-semibold text-text-primary">
              {isInfluencer ? "Influencer" : isBrand ? "Brand" : "General"} Enquiry Detail
            </h2>
            <p className="text-sm text-text-secondary">
              {isGeneral ? e.fullName : isInfluencer ? e.name : e.company_name} • {e.email}
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
              <h3 className="text-sm font-semibold text-text-primary mb-4">Contact Information</h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Name</dt>
                  <dd className="text-text-primary mt-1">{isGeneral ? e.fullName : isInfluencer ? e.name : e.contact_name}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Email</dt>
                  <dd className="text-text-primary mt-1">
                    <a href={`mailto:${e.email}`} className="underline hover:text-brand-600">{e.email}</a>
                  </dd>
                </div>
                {isInfluencer && (
                  <>
                    <div>
                      <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Platform</dt>
                      <dd className="text-text-primary mt-1">{e.platform}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Profile Link</dt>
                      <dd className="text-text-primary mt-1">
                        <a href={e.profile_link} target="_blank" rel="noopener noreferrer" className="underline hover:text-brand-600 truncate block max-w-xs">
                          {e.profile_link}
                        </a>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Niche</dt>
                      <dd className="text-text-primary mt-1">{e.niche}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Audience Size</dt>
                      <dd className="text-text-primary mt-1">{e.audience_size ?? "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Country</dt>
                      <dd className="text-text-primary mt-1">{e.country ?? "—"}</dd>
                    </div>
                  </>
                )}
                {!isInfluencer && !isGeneral && (
                  <>
                    <div>
                      <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Company</dt>
                      <dd className="text-text-primary mt-1">{e.company_name}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Website</dt>
                      <dd className="text-text-primary mt-1">
                        {e.website ? (
                          <a href={e.website} target="_blank" rel="noopener noreferrer" className="underline hover:text-brand-600">
                            {e.website}
                          </a>
                        ) : (
                          "—"
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Industry</dt>
                      <dd className="text-text-primary mt-1">{e.industry ?? "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Monthly Budget</dt>
                      <dd className="text-text-primary mt-1">{e.monthly_budget ?? "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Country</dt>
                      <dd className="text-text-primary mt-1">{e.country ?? "—"}</dd>
                    </div>
                  </>
                )}
              </dl>
            </div>

            {/* About / Message */}
            <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
              <h3 className="text-sm font-semibold text-text-primary mb-3">
                {isInfluencer ? "About" : isBrand ? "Message" : "Message"}
              </h3>
              <div className="prose prose-sm dark:prose-invert max-w-none text-text-secondary whitespace-pre-wrap">
                {isInfluencer ? e.about : e.message}
              </div>
            </div>

            {/* Campaign Goals (Brand only) */}
            {!isInfluencer && !isGeneral && e.campaign_goals && (
              <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
                <h3 className="text-sm font-semibold text-text-primary mb-3">Campaign Goals</h3>
                <p className="text-text-secondary whitespace-pre-wrap">{e.campaign_goals}</p>
              </div>
            )}

            {/* Notes */}
            <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-text-primary">Notes</h3>
                <form
                  onSubmit={(ev) => {
                    ev.preventDefault();
                    if (noteText.trim()) {
                      onAddNote(e, noteText.trim());
                      setNoteText("");
                    }
                  }}
                  className="flex gap-2"
                >
                  <Input
                    type="text"
                    value={noteText}
                    onChange={(ev) => setNoteText(ev.target.value)}
                    placeholder="Add a note…"
                    className="flex-1 bg-input"
                  />
                  <Button type="submit" size="sm">Add</Button>
                </form>
              </div>
              {e.notes && e.notes.length > 0 ? (
                <div className="space-y-3">
                  {e.notes
                    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                    .map((note) => (
                      <div
                        key={note.id}
                        className="rounded-xl border border-border-subtle bg-neutral-50/50 dark:bg-neutral-800/30 p-4 dark:border-neutral-800"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400 font-semibold text-xs">
                            {note.admin_name.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 text-xs text-text-tertiary mb-1">
                              <span className="font-medium text-text-secondary">{note.admin_name}</span>
                              <span>{new Date(note.created_at).toLocaleString()}</span>
                            </div>
                            <p className="text-sm text-text-secondary">{note.note}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-text-tertiary text-sm text-center py-4">No notes yet</p>
              )}
            </div>
          </div>

          {/* Right: Actions */}
          <div className="lg:col-span-1 space-y-6">
            {/* Status */}
            <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
              <h3 className="text-sm font-semibold text-text-primary mb-4">Status</h3>
              <div className="space-y-2">
                {availableStatuses.map((status) => (
                  <button
                    key={status}
                    onClick={() => onStatusChange(e, status)}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      e.status === status
                        ? `${STATUS_COLORS[status]} shadow-sm`
                        : "text-text-secondary hover:text-text-primary hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span>{STATUS_LABELS[status]}</span>
                      {e.status === status && <span className="text-xs opacity-75">Current</span>}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Priority */}
            <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
              <h3 className="text-sm font-semibold text-text-primary mb-4">Priority</h3>
              <div className="space-y-2">
                {availablePriorities.map((priority) => (
                  <button
                    key={priority}
                    onClick={() => onPriorityChange(e, priority)}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      e.priority === priority
                        ? `${PRIORITY_COLORS[priority]} shadow-sm`
                        : "text-text-secondary hover:text-text-primary hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span>{PRIORITY_LABELS[priority]}</span>
                      {e.priority === priority && <span className="text-xs opacity-75">Current</span>}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Assignment */}
            <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
              <h3 className="text-sm font-semibold text-text-primary mb-4">Assignment</h3>
              <select
                value={e.assigned_to ?? ""}
                onChange={(ev) => onAssignmentChange(e, ev.target.value || null)}
                className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500"
              >
                <option value="">Unassigned</option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name} ({s.email})
                  </option>
                ))}
              </select>
              {e.assigned_name && (
                <p className="text-xs text-text-tertiary mt-2">Currently assigned to: {e.assigned_name}</p>
              )}
            </div>

            {/* Metadata */}
            <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-6 shadow-sm dark:border-neutral-800">
              <h3 className="text-sm font-semibold text-text-primary mb-4">Metadata</h3>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Received</dt>
                  <dd className="text-text-primary mt-1">{new Date(e.created_at).toLocaleString()}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Last Updated</dt>
                  <dd className="text-text-primary mt-1">{new Date(e.updated_at).toLocaleString()}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-text-tertiary uppercase tracking-wider">Enquiry ID</dt>
                  <dd className="text-text-primary mt-1 font-mono text-xs">{e.id}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}