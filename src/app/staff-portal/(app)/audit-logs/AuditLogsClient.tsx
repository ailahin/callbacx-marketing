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
  ShieldIcon,
  Search,
  Filter,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  AlertTriangle,
  User,
  Database,
  Settings,
  FileText,
} from "lucide-react";
import {
  listAuditLogs,
  listAdminActivityLogs,
  getAuditLogActions,
  getAdminActivityActions,
  getAuditLogResourceTypes,
  getAdminActivityTargetTypes,
  getAdminsForFilter,
  AuditLog,
  AdminActivityLog,
} from "./action";

const AUDIT_ACTION_COLORS: Record<string, string> = {
  create: "bg-brand-100 text-brand-700 dark:bg-brand-950/20 dark:text-brand-400",
  update: "bg-warning-100 text-warning-700 dark:bg-warning-900/20 dark:text-warning-400",
  delete: "bg-error-100 text-error-700 dark:bg-error-900/20 dark:text-error-400",
  verify: "bg-sage-100 text-sage-700 dark:bg-sage-900/20 dark:text-sage-400",
  moderate: "bg-accent-100 text-accent-700 dark:bg-accent-900/20 dark:text-accent-400",
  login: "bg-brand-100 text-brand-700 dark:bg-brand-950/20 dark:text-brand-400",
  export: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800/20 dark:text-neutral-400",
  default: "bg-neutral-100 text-neutral-700 dark:bg-neutral-800/20 dark:text-neutral-400",
};

export function AuditLogsClient() {
  const [activeTab, setActiveTab] = React.useState<"audit" | "activity">("audit");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [adminFilter, setAdminFilter] = React.useState("all");
  const [actionFilter, setActionFilter] = React.useState("all");
  const [resourceFilter, setResourceFilter] = React.useState("all");
  const [dateFrom, setDateFrom] = React.useState("");
  const [dateTo, setDateTo] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const pageSize = 25;

  const [auditLogs, setAuditLogs] = React.useState<AuditLog[]>([]);
  const [activityLogs, setActivityLogs] = React.useState<AdminActivityLog[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [availableActions, setAvailableActions] = React.useState<string[]>([]);
  const [availableResources, setAvailableResources] = React.useState<string[]>([]);
  const [availableAdmins, setAvailableAdmins] = React.useState<Array<{ id: string; full_name: string; email: string }>>([]);

  React.useEffect(() => {
    loadData();
    loadFilters();
  }, [activeTab, searchQuery, adminFilter, actionFilter, resourceFilter, dateFrom, dateTo, page]);

  async function loadData() {
    setLoading(true);
    setError(null);

    try {
      if (activeTab === "audit") {
        const result = await listAuditLogs({
          search: searchQuery,
          admin_id: adminFilter !== "all" ? adminFilter : undefined,
          action: actionFilter !== "all" ? actionFilter : undefined,
          target_type: resourceFilter !== "all" ? resourceFilter : undefined,
          start_date: dateFrom || undefined,
          end_date: dateTo || undefined,
          limit: pageSize,
          offset: (page - 1) * pageSize,
        });
        if (result.error) throw new Error(result.error);
        setAuditLogs(result.data);
        setTotal(result.total);
      } else {
        const result = await listAdminActivityLogs({
          search: searchQuery,
          admin_id: adminFilter !== "all" ? adminFilter : undefined,
          action: actionFilter !== "all" ? actionFilter : undefined,
          target_type: resourceFilter !== "all" ? resourceFilter : undefined,
          limit: pageSize,
          offset: (page - 1) * pageSize,
        });
        if (result.error) throw new Error(result.error);
        setActivityLogs(result.data);
        setTotal(result.total);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load logs");
    } finally {
      setLoading(false);
    }
  }

  async function loadFilters() {
    try {
      const [actionsResult, resourcesResult, adminsResult] = await Promise.all([
        activeTab === "audit" ? getAuditLogActions() : getAdminActivityActions(),
        activeTab === "audit" ? getAuditLogResourceTypes() : getAdminActivityTargetTypes(),
        getAdminsForFilter(),
      ]);

      if (!actionsResult.error) setAvailableActions(actionsResult.data);
      if (!resourcesResult.error) setAvailableResources(resourcesResult.data);
      if (!adminsResult.error) setAvailableAdmins(adminsResult.data);
    } catch (err) {
      // Silently fail filter loading
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    loadData();
  }

  function handleFilterChange(filter: string) {
    setActionFilter(filter);
    setPage(1);
    loadData();
  }

  function handleAdminChange(adminId: string) {
    setAdminFilter(adminId);
    setPage(1);
    loadData();
  }

  function handleResourceChange(resource: string) {
    setResourceFilter(resource);
    setPage(1);
    loadData();
  }

  function handleDateChange(field: "from" | "to", value: string) {
    if (field === "from") setDateFrom(value);
    else setDateTo(value);
    setPage(1);
    loadData();
  }

  function handleTabChange(tab: "audit" | "activity") {
    setActiveTab(tab);
    setPage(1);
    setSearchQuery("");
    setAdminFilter("all");
    setActionFilter("all");
    setResourceFilter("all");
    setDateFrom("");
    setDateTo("");
    loadData();
    loadFilters();
  }

  const currentLogs = activeTab === "audit" ? auditLogs : activityLogs;
  const totalPages = Math.ceil(total / pageSize) || 1;

  const getActionColor = (action: string) => {
    const actionLower = action.toLowerCase();
    for (const [key, color] of Object.entries(AUDIT_ACTION_COLORS)) {
      if (actionLower.includes(key)) return color;
    }
    return AUDIT_ACTION_COLORS.default;
  };

  if (loading && currentLogs.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex items-center gap-2 text-text-secondary">
          <svg className="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span>Loading logs…</span>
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
        title={activeTab === "audit" ? "Security Audit Logs" : "Admin Activity Logs"}
        description={
          activeTab === "audit"
            ? "View immutable security audit trail for sensitive operations. Logs are append-only and cannot be modified."
            : "View administrator activity trail including user management, content moderation, and configuration changes."
        }
        imagePosition="none"
      />

      {/* Tab Navigation */}
      <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-sm dark:border-neutral-800 overflow-hidden mb-6">
        <div className="border-b border-border-subtle dark:border-neutral-800">
          <nav className="flex" role="tablist">
            <button
              role="tab"
              aria-selected={activeTab === "audit"}
              onClick={() => handleTabChange("audit")}
              className={cn(
                "flex-1 px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center justify-center gap-2",
                activeTab === "audit"
                  ? "border-brand-600 text-brand-600 dark:text-brand-400"
                  : "border-transparent text-text-secondary hover:text-text-primary"
              )}
            >
              <AlertTriangle className="h-4 w-4" />
              Security Audit Logs
            </button>
            <button
              role="tab"
              aria-selected={activeTab === "activity"}
              onClick={() => handleTabChange("activity")}
              className={cn(
                "flex-1 px-6 py-4 text-sm font-medium border-b-2 transition-colors flex items-center justify-center gap-2",
                activeTab === "activity"
                  ? "border-brand-600 text-brand-600 dark:text-brand-400"
                  : "border-transparent text-text-secondary hover:text-text-primary"
              )}
            >
              <User className="h-4 w-4" />
              Admin Activity
            </button>
          </nav>
        </div>

        <div className="p-6">
          <form onSubmit={handleSearch} className="mb-6">
            <div className="relative max-w-md">
              <Search className="h-4 w-4 absolute left-3 top-3.5 text-text-tertiary" />
              <Input
                type="search"
                placeholder="Search logs…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 h-9 rounded-lg border border-border-subtle bg-input text-sm"
                maxLength="100"
              />
            </div>
          </form>

          <div className="flex flex-col sm:flex-row gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">Admin:</label>
              <select
                value={adminFilter}
                onChange={(e) => handleAdminChange(e.target.value)}
                className="rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-500"
              >
                <option value="all">All Admins</option>
                {availableAdmins.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.full_name} ({a.email})
                  </option>
                ))}
              </select>
            </div>

            <QuickFilter
              filters={availableActions.map((a) => ({ label: a, value: a, count: 0 }))}
              activeFilter={actionFilter}
              onFilterChange={handleFilterChange}
              onClear={() => handleFilterChange("all")}
            />

            <QuickFilter
              filters={availableResources.map((r) => ({ label: r, value: r, count: 0 }))}
              activeFilter={resourceFilter}
              onFilterChange={handleResourceChange}
              onClear={() => handleResourceChange("all")}
            />

            {activeTab === "audit" && (
              <>
                <div className="flex items-center gap-2">
                  <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">From:</label>
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => handleDateChange("from", e.target.value)}
                    className="w-40 rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs font-medium text-text-secondary uppercase tracking-wider">To:</label>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => handleDateChange("to", e.target.value)}
                    className="w-40 rounded-lg border border-border-subtle bg-input px-3 py-2 text-sm shadow-sm"
                  />
                </div>
              </>
            )}

            <ExportButton
              data={currentLogs.map((log) => ({
                id: log.id,
                action: log.action,
                resource_type: "resource_type" in log ? log.resource_type : log.target_type,
                resource_id: "resource_id" in log ? log.resource_id : log.target_id,
                admin_name: "actor_name" in log ? log.actor_name : log.admin_name,
                created_at: log.created_at,
              }))}
              filename={`${activeTab}-logs`}
            />
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-sm dark:border-neutral-800 overflow-hidden">
        <div className="overflow-x-auto">
          <DataTable
            columns={activeTab === "audit" ? [
              { key: "created_at", label: "Timestamp", sortable: true, width: "180px", format: (v) => new Date(String(v)).toLocaleString() },
              { key: "action", label: "Action", sortable: true, width: "160px", format: (value) => (
                <Badge variant="default" className={cn(getActionColor(value as string))}>
                  {(value as string).replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                </Badge>
              )},
              { key: "resource_type", label: "Resource", sortable: true, width: "160px" },
              { key: "resource_id", label: "Resource ID", sortable: true, width: "180px", format: (v) => v ? String(v).slice(0, 36) : "—" },
              { key: "actor_name", label: "Actor", sortable: true, width: "180px", format: (v) => v ?? "System" },
              { key: "actor_email", label: "Actor Email", sortable: true, width: "200px", format: (v) => v ?? "—" },
              { key: "ip_address", label: "IP Address", sortable: true, width: "140px", format: (v) => v ?? "—" },
            ] : [
              { key: "created_at", label: "Timestamp", sortable: true, width: "180px", format: (v) => new Date(String(v)).toLocaleString() },
              { key: "action", label: "Action", sortable: true, width: "180px", format: (value) => (
                <Badge variant="default" className={cn(getActionColor(value as string))}>
                  {(value as string).replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())}
                </Badge>
              )},
              { key: "target_type", label: "Target Type", sortable: true, width: "160px" },
              { key: "target_id", label: "Target ID", sortable: true, width: "180px", format: (v) => v ? String(v).slice(0, 36) : "—" },
              { key: "admin_name", label: "Admin", sortable: true, width: "180px", format: (v) => v ?? "—" },
              { key: "admin_email", label: "Admin Email", sortable: true, width: "200px", format: (v) => v ?? "—" },
              { key: "ip_address", label: "IP Address", sortable: true, width: "140px", format: (v) => v ?? "—" },
            ]}
            data={currentLogs as unknown as Record<string, unknown>[]}
            loading={loading}
            onRowClick={(row) => {
              const log = currentLogs.find((l) => l.id === row.id);
              if (log) {
                alert(JSON.stringify(log, null, 2));
              }
            }}
            emptyMessage="No logs found"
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
    </div>
  );
}