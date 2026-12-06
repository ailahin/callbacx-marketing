"use client";

import * as React from "react";
import { PageHero } from "@/components/sections/PageHero";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import {
  listInfluencerEnquiries,
  listBrandEnquiries,
  listGeneralEnquiries,
  updateInfluencerEnquiry,
  updateBrandEnquiry,
  updateGeneralEnquiry,
  getEnquiryStats,
  getStaffForAssignment,
  InfluencerEnquiry,
  BrandEnquiry,
  GeneralEnquiry,
  EnquiryStatus,
  EnquiryPriority,
} from "./action";
import { EnquiriesTabSelector } from "./EnquiriesTabSelector";
import { EnquiriesStatsRow } from "./EnquiriesStatsRow";
import { EnquiriesToolbar } from "./EnquiriesToolbar";
import { EnquiriesDataTable } from "./EnquiriesDataTable";
import { EnquiriesPagination } from "./EnquiriesPagination";
import { EnquiryDetailModal } from "./EnquiryDetailModal";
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
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "normal", label: "Normal" },
  { value: "low", label: "Low" },
];

interface EnquiriesClientState {
  infEnquiries: InfluencerEnquiry[];
  infLoading: boolean;
  infError: string | null;
  infTotal: number;
  infPage: number;
  brandEnquiries: BrandEnquiry[];
  brandLoading: boolean;
  brandError: string | null;
  brandTotal: number;
  brandPage: number;
  genEnquiries: GeneralEnquiry[];
  genLoading: boolean;
  genError: string | null;
  genTotal: number;
  genPage: number;
  activeTab: "influencer" | "brand" | "general";
  searchQuery: string;
  statusFilter: string;
  priorityFilter: string;
  showDetailModal: boolean;
  selectedEnquiry: InfluencerEnquiry | BrandEnquiry | GeneralEnquiry | null;
  enquiryType: "influencer" | "brand" | "general" | null;
  staff: Array<{ id: string; full_name: string; email: string }>;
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
        const result = await listGeneralEnquiries({
          search: searchQuery,
          status: statusFilter !== "all" ? statusFilter as EnquiryStatus : undefined,
          priority: priorityFilter !== "all" ? priorityFilter as EnquiryPriority : undefined,
          limit: pageSize,
          offset: (genPage - 1) * pageSize,
        });
        if (result.error) throw new Error(result.error);
        setState((prev) => ({
          ...prev,
          genEnquiries: result.data,
          genTotal: result.total,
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

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setState((prev) => ({
      ...prev,
      infPage: 1,
      brandPage: 1,
      genPage: 1,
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
    enquiry: InfluencerEnquiry | BrandEnquiry | GeneralEnquiry,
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
      } else if (enquiryType === "brand") {
        const result = await updateBrandEnquiry(
          { id: enquiry.id, status: newStatus },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      } else {
        const result = await updateGeneralEnquiry(
          { id: enquiry.id, status: newStatus },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      }
      closeDetailModal();
      loadData({
        tab: state.activeTab,
        searchQuery: state.searchQuery,
        statusFilter: state.statusFilter,
        priorityFilter: state.priorityFilter,
        infPage: state.infPage,
        brandPage: state.brandPage,
        genPage: state.genPage,
      });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update status");
    }
  }

  async function handlePriorityChangeEnquiry(
    enquiry: InfluencerEnquiry | BrandEnquiry | GeneralEnquiry,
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
      } else if (enquiryType === "brand") {
        const result = await updateBrandEnquiry(
          { id: enquiry.id, priority: newPriority },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      } else {
        const result = await updateGeneralEnquiry(
          { id: enquiry.id, priority: newPriority },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      }
      closeDetailModal();
      loadData({
        tab: state.activeTab,
        searchQuery: state.searchQuery,
        statusFilter: state.statusFilter,
        priorityFilter: state.priorityFilter,
        infPage: state.infPage,
        brandPage: state.brandPage,
        genPage: state.genPage,
      });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update priority");
    }
  }

  async function handleAssignmentChange(
    enquiry: InfluencerEnquiry | BrandEnquiry | GeneralEnquiry,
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
      } else if (enquiryType === "brand") {
        const result = await updateBrandEnquiry(
          { id: enquiry.id, assigned_to: assignedTo },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      } else {
        const result = await updateGeneralEnquiry(
          { id: enquiry.id, assigned_to: assignedTo },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      }
      closeDetailModal();
      loadData({
        tab: state.activeTab,
        searchQuery: state.searchQuery,
        statusFilter: state.statusFilter,
        priorityFilter: state.priorityFilter,
        infPage: state.infPage,
        brandPage: state.brandPage,
        genPage: state.genPage,
      });
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update assignment");
    }
  }

  async function handleAddNote(enquiry: InfluencerEnquiry | BrandEnquiry | GeneralEnquiry, note: string) {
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
      } else if (enquiryType === "brand") {
        const result = await updateBrandEnquiry(
          { id: enquiry.id, note: note.trim() },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      } else {
        const result = await updateGeneralEnquiry(
          { id: enquiry.id, note: note.trim() },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      }
      closeDetailModal();
      loadData({
        tab: state.activeTab,
        searchQuery: state.searchQuery,
        statusFilter: state.statusFilter,
        priorityFilter: state.priorityFilter,
        infPage: state.infPage,
        brandPage: state.brandPage,
        genPage: state.genPage,
      });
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
        <Button variant="outline" size="sm" onClick={() => loadData({
          tab: state.activeTab,
          searchQuery: state.searchQuery,
          statusFilter: state.statusFilter,
          priorityFilter: state.priorityFilter,
          infPage: state.infPage,
          brandPage: state.brandPage,
          genPage: state.genPage,
        })} className="mt-3">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHero
        title="Enquiry Inbox"
        description="Manage influencer, brand and general enquiries - review, assign, and track all incoming requests."
        imagePosition="none"
      />

      <EnquiriesStatsRow
        activeTab={state.activeTab}
        infStats={infStats}
        brandStats={brandStats}
        genStats={genStats}
      />

      <EnquiriesTabSelector
        activeTab={state.activeTab}
        infStats={infStats}
        brandStats={brandStats}
        genStats={genStats}
        onTabChange={handleTabChange}
      />

      <SectionTitle title={state.activeTab === "influencer" ? "Influencer Enquiries" : state.activeTab === "brand" ? "Brand Enquiries" : "General Enquiries"} textAlign="left" />

      <EnquiriesToolbar
        activeTab={state.activeTab}
        searchQuery={state.searchQuery}
        filteredStatusOptions={filteredStatusOptions}
        priorityOptions={PRIORITY_OPTIONS}
        statusFilter={state.statusFilter}
        priorityFilter={state.priorityFilter}
        currentEnquiries={currentEnquiries as Record<string, unknown>[]}
        onSearchChange={(e) => setState({ ...state, searchQuery: e.target.value })}
        onSearchSubmit={handleSearch}
        onFilterChange={handleFilterChange}
        onPriorityChange={handlePriorityChange}
      />

      <EnquiriesDataTable
        activeTab={state.activeTab}
        currentEnquiries={currentEnquiries as Record<string, unknown>[]}
        loading={currentLoading}
        emptyMessage={`No ${state.activeTab} enquiries found`}
        onRowClick={(row) => {
          const enquiry = currentEnquiries.find(
            (e) => e.id === row.id
          );
          if (enquiry) {
            openDetailModal(enquiry, state.activeTab);
          }
        }}
        statusColors={STATUS_COLORS}
        statusLabels={STATUS_LABELS}
        priorityColors={PRIORITY_COLORS}
        priorityLabels={PRIORITY_LABELS}
      />

      <EnquiriesPagination
        currentPage={currentPage}
        totalPages={totalPages}
        currentTotal={currentTotal}
        pageSize={pageSize}
        onPrev={() => handlePageChange(state.activeTab, -1)}
        onNext={() => handlePageChange(state.activeTab, 1)}
      />

      {state.showDetailModal && state.selectedEnquiry && state.enquiryType && (
        <EnquiryDetailModal
          enquiry={state.selectedEnquiry as any}
          type={state.enquiryType}
          staff={state.staff}
          onClose={closeDetailModal}
          onStatusChange={handleStatusChange}
          onPriorityChange={handlePriorityChangeEnquiry}
          onAssignmentChange={handleAssignmentChange}
          onAddNote={handleAddNote}
          adminId={adminId}
          adminName={adminName}
          enquiryEmail={state.selectedEnquiry.email}
        />
      )}
    </div>
  );
}
