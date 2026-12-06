"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import {
  CheckCircleIcon,
  ClockIcon,
  AlertTriangleIcon,
  UserIcon,
  CalendarIcon,
  Edit2Icon,
  Trash2Icon,
  MoreHorizontalIcon,
  CopyIcon,
  Share2Icon,
  Loader2Icon,
} from "lucide-react";
import type { Task } from "@/app/staff-portal/(app)/tasks/action";

const STATUS_CONFIG: Record<Task["status"], { label: string; variant: "success" | "warning" | "error" | "info" | "default"; icon: React.ElementType }> = {
  todo: { label: "To Do", variant: "default", icon: ClockIcon },
  in_progress: { label: "In Progress", variant: "info", icon: ClockIcon },
  blocked: { label: "Blocked", variant: "error", icon: AlertTriangleIcon },
  done: { label: "Done", variant: "success", icon: CheckCircleIcon },
  cancelled: { label: "Cancelled", variant: "default", icon: AlertTriangleIcon },
};

const PRIORITY_CONFIG: Record<Task["priority"], { label: string; variant: "success" | "warning" | "error" | "default" }> = {
  low: { label: "Low", variant: "default" },
  normal: { label: "Normal", variant: "default" },
  high: { label: "High", variant: "warning" },
  urgent: { label: "Urgent", variant: "error" },
};

function TagIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.13 13.13l-7 7a2 2 0 01-2.83 0L3 12.83V4a1 1 0 011-1h8.83l7.3 7.3a2 2 0 010 2.83zM7.5 7.5h.01" />
    </svg>
  );
}

interface TaskCardProps {
  task: Task;
  onComplete?: (task: Task) => void;
  onReopen?: (task: Task) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  onClick?: (task: Task) => void;
  onSelect?: (taskId: string, selected: boolean) => void;
  selected?: boolean;
  compact?: boolean;
}

interface MenuItemProps {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  variant?: "default" | "danger";
}

function MenuItem({ label, icon, onClick, variant = "default" }: MenuItemProps) {
  return (
    <Button
      onClick={onClick}
      variant={variant === "danger" ? "ghost" : "ghost"}
      className={cn(
        "w-full flex items-center justify-start gap-2 px-3 py-2 text-sm text-left",
        variant === "danger"
          ? "text-text-secondary hover:text-error-600 dark:hover:text-error-400 hover:bg-error-50 dark:hover:bg-error-100"
          : "text-text-secondary hover:text-brand-600 dark:hover:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-100/50"
      )}
    >
      {icon}
      <span>{label}</span>
    </Button>
  );
}

export function TaskCard({
  task,
  onComplete,
  onReopen,
  onEdit,
  onDelete,
  onClick,
  onSelect,
  selected = false,
  compact = false,
}: TaskCardProps) {
  const statusConfig = STATUS_CONFIG[task.status];
  const priorityConfig = PRIORITY_CONFIG[task.priority];
  const isOverdue = task.due_date && task.status !== "done" && new Date(task.due_date) < new Date();
  const isDone = task.status === "done";

  const [menuOpen, setMenuOpen] = React.useState(false);

  const handleToggle = () => {
    setMenuOpen(false);
    if (isDone && onReopen) onReopen(task);
    else if (!isDone && onComplete) onComplete(task);
  };

  const handleMenuItem = (action: "edit" | "delete" | "duplicate" | "copy" | "close") => {
    setMenuOpen(false);
    switch (action) {
      case "edit":
        onEdit?.(task);
        break;
      case "delete":
        onDelete?.(task);
        break;
      case "duplicate":
        if (onEdit) {
          onEdit({ ...task, title: `Copy of ${task.title}` } as Task);
        }
        break;
      case "copy":
        if (navigator.clipboard) {
          navigator.clipboard.writeText(task.title);
        }
        break;
      case "close":
        break;
    }
  };

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuOpen && e.target instanceof Node && !e.target.isConnected) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  return (
    <Card
      variant="outlined"
      padding={compact ? "sm" : "md"}
      className={cn(
        "relative hover:border-brand-300 dark:hover:border-brand-800 transition-colors border-brand-50/50 dark:border-brand-950/10",
        isDone && "bg-success-50/50 dark:bg-success-950/5 border-success-200/50 dark:border-success-900/20",
        onClick ? "cursor-pointer" : ""
      )}
      onClick={onClick ? () => onClick(task) : undefined}
    >
      {/* Header row: checkbox + status toggle + menu */}
      <div className={cn(
        "flex items-start justify-between gap-3 mb-3",
        compact ? "flex-col sm:flex-row" : ""
      )}>
        <div className={cn(
          "flex items-start gap-3 flex-1 min-w-0",
          compact ? "w-full" : ""
        )}>
          {/* Selection checkbox */}
          {onSelect && (
            <div className="flex-shrink-0 mt-0.5">
              <input
                type="checkbox"
                checked={selected}
                onChange={(e) => {
                  e.stopPropagation();
                  onSelect(task.id, e.target.checked);
                }}
                className="w-4 h-4 rounded border-border-subtle text-brand-600 focus:ring-brand-500 dark:border-neutral-600 dark:bg-neutral-800 cursor-pointer"
                aria-label={`Select ${task.title}`}
              />
            </div>
          )}

          {/* Status / Completion Toggle */}
          <div className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style={{ backgroundColor: isDone ? "#10b98120" : "transparent" }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleToggle();
              }}
              className={cn(
                "w-6 h-6 rounded-full flex items-center justify-center transition-all",
                isDone
                  ? "text-success-600 border-2 border-success-600 dark:text-success-400 dark:border-success-400"
                  : "text-neutral-400 border-2 border-neutral-300 dark:text-neutral-500 dark:border-neutral-700 hover:border-brand-500 dark:hover:border-brand-400"
              )}
              aria-label={isDone ? "Mark as incomplete" : "Mark as complete"}
            >
              <CheckCircleIcon className={cn("h-3.5 w-3.5", isDone ? "fill-current" : "")} />
            </button>
          </div>
        </div>

        {/* Three dots menu */}
        <div className="flex-shrink-0">
          <Button
            size="icon-sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(!menuOpen);
            }}
            className="text-text-secondary hover:text-brand-600 dark:hover:text-brand-400 hover:border-brand-300 dark:hover:border-brand-800"
            aria-label="More options"
          >
            <MoreHorizontalIcon className="h-3.5 w-3.5" />
          </Button>
          {menuOpen && (
            <div
              className={cn(
                "absolute z-20 w-48 rounded-xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-xl dark:border-neutral-800 animate-in fade-in zoom-in duration-100",
                menuOpen ? "" : "hidden",
                compact ? "top-12 right-0" : "top-12 right-0"
              )}
            >
              <MenuItem label="Edit task" icon={<Edit2Icon className="h-4 w-4" />} onClick={() => handleMenuItem("edit")} />
              <MenuItem label="Duplicate" icon={<CopyIcon className="h-4 w-4" />} onClick={() => handleMenuItem("duplicate")} />
              <MenuItem
                label="Copy title"
                icon={<CopyIcon className="h-4 w-4" />}
                onClick={() => handleMenuItem("copy")}
              />
              <MenuItem label="Delete task" icon={<Trash2Icon className="h-4 w-4" />} variant="danger" onClick={() => handleMenuItem("delete")} />
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="min-w-0">
        {/* Top row: Title + status/priority badges + category */}
        <div className={cn(
          "flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2",
          compact ? "gap-2" : "gap-2"
        )}>
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <h4
              className={cn(
                "text-sm font-semibold leading-tight truncate",
                isDone ? "text-text-tertiary line-through" : "text-text-primary"
              )}
              title={task.title}
            >
              {task.title}
            </h4>
            {isOverdue && (
              <Badge variant="error" size="xs" className="text-xs whitespace-nowrap">
                <AlertTriangleIcon className="h-3 w-3 mr-1" />
                Overdue
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1 flex-wrap sm:gap-1.5">
            <Badge variant={statusConfig.variant as any} size="xs" className="text-xs capitalize whitespace-nowrap">
              {statusConfig.label}
            </Badge>
            <Badge variant={priorityConfig.variant as any} size="xs" className="text-xs capitalize border whitespace-nowrap">
              {priorityConfig.label}
            </Badge>
            {task.category && (
              <Badge
                size="xs"
                variant="outline"
                className="text-xs capitalize whitespace-nowrap"
                style={{
                  borderColor: task.category.color,
                  color: task.category.color,
                }}
              >
                {task.category.name}
              </Badge>
            )}
          </div>
        </div>

        {task.description && (
          <p className={cn(
            "text-xs text-text-secondary line-clamp-2",
            isDone ? "text-text-tertiary" : ""
          )}>{task.description}</p>
        )}

        {/* Meta Row */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-text-tertiary mt-2">
          {task.assignee_name && (
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-[10px] font-medium text-neutral-600 dark:text-neutral-400 overflow-hidden shrink-0">
                {task.assignee_name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <span className="truncate max-w-[120px]">{task.assignee_name}</span>
            </div>
          )}
          {task.category && (
            <div className="flex items-center gap-1 shrink-0">
              <span className="w-1 h-1 rounded-full shrink-0" style={{ backgroundColor: task.category.color }} />
              <span className="text-xs truncate max-w-[80px]">{task.category.name}</span>
            </div>
          )}
          {task.due_date && (
            <div className={cn("flex items-center gap-1 shrink-0", isOverdue ? "text-error-600 dark:text-error-400 font-medium" : "")}>
              <CalendarIcon className="h-3.5 w-3.5 shrink-0" />
              <span className="text-xs truncate max-w-[80px]" title={new Date(task.due_date).toLocaleString()}>
                {new Date(task.due_date).toLocaleDateString()}
              </span>
            </div>
          )}
          {task.tags.length > 0 && (
            <span className="flex items-center gap-1 shrink-0">
              <TagIcon className="h-3 w-3 shrink-0" />
              <span className="text-xs truncate max-w-[60px]">{task.tags[0]}{task.tags.length > 1 && ` +${task.tags.length - 1}`}</span>
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
