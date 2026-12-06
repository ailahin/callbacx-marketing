"use client";

import * as React from "react";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

interface EnquiriesDataTableProps {
  activeTab: "influencer" | "brand" | "general";
  currentEnquiries: Record<string, unknown>[];
  loading: boolean;
  emptyMessage: string;
  onRowClick: (row: Record<string, unknown>) => void;
  statusColors: Record<string, string>;
  statusLabels: Record<string, string>;
  priorityColors: Record<string, string>;
  priorityLabels: Record<string, string>;
}

export function EnquiriesDataTable({
  activeTab,
  currentEnquiries,
  loading,
  emptyMessage,
  onRowClick,
  statusColors,
  statusLabels,
  priorityColors,
  priorityLabels,
}: EnquiriesDataTableProps) {
  const columns =
    activeTab === "influencer"
      ? [
          { key: "name", label: "Name", sortable: true, width: "160px" },
          { key: "email", label: "Email", sortable: true, width: "200px" },
          { key: "platform", label: "Platform", sortable: true, width: "100px" },
          { key: "niche", label: "Niche", sortable: true, width: "120px" },
          { key: "status", label: "Status", sortable: true, width: "110px" },
          { key: "priority", label: "Priority", sortable: true, width: "90px" },
          { key: "assigned_name", label: "Assigned", sortable: true, width: "120px" },
          { key: "created_at", label: "Received", sortable: true, width: "120px" },
        ]
      : activeTab === "brand"
        ? [
            { key: "company_name", label: "Company", sortable: true, width: "160px" },
            { key: "contact_name", label: "Contact", sortable: true, width: "130px" },
            { key: "email", label: "Email", sortable: true, width: "200px" },
            { key: "industry", label: "Industry", sortable: true, width: "120px" },
            { key: "status", label: "Status", sortable: true, width: "110px" },
            { key: "priority", label: "Priority", sortable: true, width: "90px" },
            { key: "assigned_name", label: "Assigned", sortable: true, width: "120px" },
            { key: "created_at", label: "Received", sortable: true, width: "120px" },
          ]
        : [
            { key: "name", label: "Name", sortable: true, width: "140px" },
            { key: "email", label: "Email", sortable: true, width: "200px" },
            { key: "company", label: "Company", sortable: true, width: "140px" },
            { key: "subject", label: "Subject", sortable: true, width: "140px" },
            { key: "phone", label: "Phone", sortable: true, width: "140px" },
            { key: "message", label: "Message", sortable: true, width: "250px" },
            { key: "status", label: "Status", sortable: true, width: "110px" },
            { key: "priority", label: "Priority", sortable: true, width: "90px" },
            { key: "assigned_name", label: "Assigned", sortable: true, width: "120px" },
            { key: "created_at", label: "Received", sortable: true, width: "120px" },
          ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border-subtle dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/30">
            {columns.map((col) => (
              <th key={col.key} className="px-4 py-3 font-medium text-text-secondary">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {currentEnquiries.map((row) => (
            <tr
              key={row.id}
              className="border-b border-border-subtle dark:border-neutral-800 hover:bg-neutral-50/50 dark:hover:bg-neutral-800/50 cursor-pointer"
              onClick={() => onRowClick(row)}
            >
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3 text-text-secondary">
                  {col.key === "status" ? (
                    <Badge
                      variant="default"
                      className={cn(
                        statusColors[row[col.key] as string],
                        row[col.key] ? "" : ""
                      )}
                    >
                      {statusLabels[row[col.key] as string] ?? row[col.key]}
                    </Badge>
                  ) : col.key === "priority" ? (
                    <Badge
                      variant="default"
                      className={cn(
                        priorityColors[row[col.key] as string],
                        row[col.key] ? "" : ""
                      )}
                    >
                      {priorityLabels[row[col.key] as string] ?? row[col.key]}
                    </Badge>
                  ) : col.key === "created_at" ? (
                    <span className="text-text-primary">
                      {new Date(String(row[col.key])).toLocaleDateString()}
                    </span>
                  ) : col.key === "subject" && activeTab === "general" ? (
                    <Badge variant="secondary" className="text-xs">
                      {String(row[col.key] ?? "").replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                    </Badge>
                  ) : col.key === "message" && activeTab === "general" ? (
                    <span className="text-text-secondary max-w-xs truncate block">
                      {String(row[col.key] ?? "")}
                    </span>
                  ) : (
                    <span className="text-text-primary">{row[col.key]}</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
