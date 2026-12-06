"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import {
  listTasks,
  listTaskCategories,
  createTaskCategory,
  updateTaskCategory,
  deleteTaskCategory,
  completeTask,
  deleteTask,
  updateTask,
  batchCompleteTasks,
  batchUpdateTasks,
  batchDeleteTasks,
  getStaffForTaskAssignment,
  type Task,
  type TaskStatus,
  type TaskPriority,
  type TaskCategory,
} from "@/app/staff-portal/(app)/tasks/action";
import { TaskCard } from "./TaskCard";
import { AssignTaskModal } from "./AssignTaskModal";
import {
  SearchIcon,
  ClockIcon,
  AlertCircleIcon,
  RefreshCwIcon,
  EditIcon,
  Trash2Icon,
  LayoutList,
  KanbanIcon,
  BarChart3,
  UserIcon,
  TagIcon,
  PlusIcon,
  XIcon,
  CheckCircle2Icon,
  AlertTriangleIcon as AlertTriangleIconLucide,
} from "lucide-react";

interface TaskListProps {
  /** Optional filter to scope tasks to a related entity (e.g. an enquiry) */
  relatedType?: string;
  relatedId?: string;
  /** When true, only show tasks assigned to the current user */
  myTasks?: boolean;
  /** Show compact card variant */
  compact?: boolean;
  /** Admin id for audit logging on mutations */
  adminId?: string;
  /** Admin name for audit logging on mutations */
  adminName?: string;
  /** Callback when a task is created/updated/deleted */
  onChange?: () => void;
}

const STATUS_OPTIONS: Array<{ value: TaskStatus | "all"; label: string }> = [
  { value: "all", label: "All Status" },
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "blocked", label: "Blocked" },
  { value: "done", label: "Done" },
  { value: "cancelled", label: "Cancelled" },
];

const PRIORITY_OPTIONS: Array<{ value: TaskPriority | "all"; label: string }> = [
  { value: "all", label: "All Priority" },
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "normal", label: "Normal" },
  { value: "low", label: "Low" },
];

const GROUP_OPTIONS: Array<{ value: "none" | "category" | "status" | "assignee" | "priority"; label: string }> = [
  { value: "none", label: "No Grouping" },
  { value: "category", label: "Group by Category" },
  { value: "status", label: "Group by Status" },
  { value: "assignee", label: "Group by Assignee" },
  { value: "priority", label: "Group by Priority" },
];

const BULK_ACTIONS: Array<{
  value: "complete" | "reopen" | "delete" | "status" | "assignee" | "category" | "priority";
  label: string;
  icon: React.ElementType;
  color: "default" | "success" | "error" | "outline";
}> = [
  { value: "complete", label: "Mark Done", icon: CheckCircle2Icon, color: "success" },
  { value: "reopen", label: "Reopen", icon: ClockIcon, color: "outline" },
  { value: "delete", label: "Delete", icon: Trash2Icon, color: "error" },
  { value: "status", label: "Change Status", icon: AlertTriangleIconLucide, color: "outline" },
  { value: "assignee", label: "Change Assignee", icon: UserIcon, color: "outline" },
  { value: "category", label: "Change Category", icon: TagIcon, color: "outline" },
  { value: "priority", label: "Change Priority", icon: AlertTriangleIconLucide, color: "outline" },
];

export function TaskList({
  relatedType,
  relatedId,
  myTasks = false,
  compact = false,
  adminId,
  adminName,
  onChange,
}: TaskListProps) {
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [statusFilter, setStatusFilter] = React.useState<TaskStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = React.useState<TaskPriority | "all">("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [assigneeFilter, setAssigneeFilter] = React.useState<string | "all">("all");
  const [groupBy, setGroupBy] = React.useState<"none" | "category" | "status" | "assignee" | "priority">("none");
  const [staff, setStaff] = React.useState<Array<{ id: string; full_name: string; email: string }>>([]);
  const [categories, setCategories] = React.useState<TaskCategory[]>([]);
  const [refreshKey, setRefreshKey] = React.useState(0);

  // Bulk selection state
  const [selectedTaskIds, setSelectedTaskIds] = React.useState<Set<string>>(new Set());
  const [bulkAction, setBulkAction] = React.useState<BULK_ACTIONS[number]["value"] | null>(null);
  const [bulkStatus, setBulkStatus] = React.useState<TaskStatus | "">("");
  const [bulkPriority, setBulkPriority] = React.useState<TaskPriority | "">("");
  const [bulkAssignee, setBulkAssignee] = React.useState<string>("");

  // Edit modal state
  const [editModalOpen, setEditModalOpen] = React.useState(false);
  const [editTask, setEditTask] = React.useState<Task | null>(null);

  // Category management modal state
  const [categoryModalOpen, setCategoryModalOpen] = React.useState(false);
  const [editingCategory, setEditingCategory] = React.useState<TaskCategory | null>(null);
  const [categoryName, setCategoryName] = React.useState("");
  const [categoryColor, setCategoryColor] = React.useState("#6b7280");

  const isAllSelected = tasks.length > 0 && tasks.every((t) => selectedTaskIds.has(t.id));
  const isSomeSelected = selectedTaskIds.size > 0;
  const selectedTasks = tasks.filter((t) => selectedTaskIds.has(t.id));

  const loadTasks = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let result;
      if (relatedType && relatedId) {
        result = await listTasks({
          related_type: relatedType,
          related_id: relatedId,
          limit: 100,
          offset: 0,
        });
      } else {
        result = await listTasks({
          status: statusFilter === "all" ? undefined : statusFilter,
          priority: priorityFilter === "all" ? undefined : priorityFilter,
          assignee_id: assigneeFilter === "all" ? undefined : assigneeFilter,
          search: searchQuery || undefined,
          limit: 100,
          offset: 0,
        });
      }

      if (result.error) throw new Error(result.error);

      let filtered = result.data;
      if (myTasks) {
        filtered = filtered.filter((t) => t.assignee_id !== null);
      }

      setTasks(filtered);
      // Clear selection if selected tasks no longer exist
      setSelectedTaskIds((prev) => {
        const next = new Set(prev);
        filtered.forEach((t) => {
          if (!next.has(t.id)) next.delete(t.id);
        });
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, [
    relatedType,
    relatedId,
    myTasks,
    statusFilter,
    priorityFilter,
    assigneeFilter,
    searchQuery,
    refreshKey,
  ]);

  const loadStaff = React.useCallback(async () => {
    try {
      const result = await getStaffForTaskAssignment();
      if (!result.error) {
        setStaff(result.data);
      }
    } catch {
      // Silently fail
    }
  }, []);

  const loadCategories = React.useCallback(async () => {
    try {
      const result = await listTaskCategories({});
      if (!result.error) {
        setCategories(result.data);
      }
    } catch {
      // Silently fail
    }
  }, []);

  React.useEffect(() => {
    loadTasks();
    loadStaff();
    loadCategories();
  }, [loadTasks, loadStaff, loadCategories]);

  // ---- Selection handlers ----
  const toggleSelect = (taskId: string, checked: boolean) => {
    setSelectedTaskIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(taskId);
      else next.delete(taskId);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedTaskIds(new Set());
    } else {
      setSelectedTaskIds(new Set(tasks.map((t) => t.id)));
    }
  };

  const clearSelection = () => {
    setSelectedTaskIds(new Set());
    setBulkAction(null);
  };

  // ---- Bulk action handlers ----
  const handleBulkAction = async () => {
    if (!isSomeSelected) return;
    const ids = Array.from(selectedTaskIds);

    try {
      let result: any;
      switch (bulkAction) {
        case "complete":
          result = await batchCompleteTasks(ids, adminId ?? "", adminName ?? "", true);
          break;
        case "reopen":
          result = await batchCompleteTasks(ids, adminId ?? "", adminName ?? "", false);
          break;
        case "delete":
          if (!window.confirm(`Delete ${selectedTasks.length} selected task(s)?`)) return;
          result = await batchDeleteTasks(ids, adminId ?? "", adminName ?? "");
          break;
        case "status":
          if (!bulkStatus) {
            alert("Please select a status");
            return;
          }
          result = await batchUpdateTasks(
            { ids, status: bulkStatus },
            adminId ?? "",
            adminName ?? ""
          );
          break;
        case "assignee":
          result = await batchUpdateTasks(
            { ids, assignee_id: bulkAssignee || null },
            adminId ?? "",
            adminName ?? ""
          );
          break;
        case "category":
          if (!bulkAssignee) {
            alert("Please select a category");
            return;
          }
          result = await batchUpdateTasks(
            { ids, category_id: bulkAssignee || null },
            adminId ?? "",
            adminName ?? ""
          );
          break;
        case "priority":
          if (!bulkPriority) {
            alert("Please select a priority");
            return;
          }
          result = await batchUpdateTasks(
            { ids, priority: bulkPriority as TaskPriority },
            adminId ?? "",
            adminName ?? ""
          );
          break;
        default:
          return;
      }

      if (result.error) throw new Error(result.error);
      setRefreshKey((k) => k + 1);
      clearSelection();
      onChange?.();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Bulk action failed");
    }
  };

  const handleComplete = async (task: Task) => {
    try {
      const result = await completeTask(
        task.id,
        adminId ?? "",
        adminName ?? "",
        task.status !== "done"
      );
      if (result.error) throw new Error(result.error);
      setRefreshKey((k) => k + 1);
      onChange?.();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update task");
    }
  };

  const handleDelete = async (task: Task) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      const result = await deleteTask(task.id, adminId ?? "", adminName ?? "");
      if (result.error) throw new Error(result.error);
      setRefreshKey((k) => k + 1);
      onChange?.();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete task");
    }
  };

  const handleEdit = (task: Task) => {
    setEditTask(task);
    setEditModalOpen(true);
  };

  const handleEditSaved = () => {
    setEditModalOpen(false);
    setEditTask(null);
    setRefreshKey((k) => k + 1);
    onChange?.();
  };

  // Category management
  const handleCategorySave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCategory) {
        const result = await updateTaskCategory(
          { id: editingCategory.id, name: categoryName.trim(), color: categoryColor },
          adminId ?? "",
          adminName ?? ""
        );
        if (result.error) throw new Error(result.error);
      } else {
        const result = await createTaskCategory(
          { name: categoryName.trim(), color: categoryColor },
          adminId ?? "",
          adminName ?? ""
        );
        if (result.error) throw new Error(result.error);
      }
      setCategoryModalOpen(false);
      setEditingCategory(null);
      setCategoryName("");
      setCategoryColor("#6b7280");
      setRefreshKey((k) => k + 1);
      loadCategories();
      onChange?.();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to save category");
    }
  };

  const handleDeleteCategory = async (cat: TaskCategory) => {
    if (!window.confirm(`Delete category "${cat.name}"? Tasks in this category will have their category removed.`)) return;
    try {
      const result = await deleteTaskCategory(cat.id, adminId ?? "", adminName ?? "");
      if (result.error) throw new Error(result.error);
      setRefreshKey((k) => k + 1);
      loadCategories();
      onChange?.();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete category");
    }
  };

  const handleEditCategory = (cat: TaskCategory) => {
    setEditingCategory(cat);
    setCategoryName(cat.name);
    setCategoryColor(cat.color);
    setCategoryModalOpen(true);
  };

  const handleNewCategory = () => {
    setEditingCategory(null);
    setCategoryName("");
    setCategoryColor("#6b7280");
    setCategoryModalOpen(true);
  };

  const assigneeOptions = React.useMemo(() => {
    return [
      { value: "all", label: "All Assignees" },
      ...staff.map((s) => ({ value: s.id, label: s.full_name })),
    ];
  }, [staff]);

  // Group tasks
  const groupedTasks = React.useMemo(() => {
    if (groupBy === "none") return null;

    const groups = new Map<string, Task[]>();
    tasks.forEach((task) => {
      let key: string;
      switch (groupBy) {
        case "category":
          key = task.category?.name ?? "Uncategorized";
          break;
        case "status":
          key = STATUS_OPTIONS.find((s) => s.value === task.status)?.label ?? task.status;
          break;
        case "assignee":
          key = task.assignee_name ?? "Unassigned";
          break;
        case "priority":
          key = PRIORITY_OPTIONS.find((p) => p.value === task.priority)?.label ?? task.priority;
          break;
        default:
          key = "Other";
      }
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(task);
    });

    return Array.from(groups.entries()).map(([groupName, groupTasks]) => ({
      groupName,
      tasks: groupTasks,
    }));
  }, [tasks, groupBy]);

  const filteredTasks = groupBy === "none" ? tasks : groupedTasks?.flatMap((g) => g.tasks) ?? [];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-2 text-text-secondary">
          <ClockIcon className="h-5 w-5 animate-spin" />
          <span>Loading tasks…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400 text-sm">
        {error}
        <Button variant="outline" size="sm" onClick={loadTasks} className="mt-3">
          <RefreshCwIcon className="h-3.5 w-3.5 mr-1" />
          Retry
        </Button>
      </div>
    );
  }

  if (filteredTasks.length === 0) {
    return (
      <div className="rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 p-8 text-center dark:border-neutral-800">
        <ClockIcon className="h-12 w-12 mx-auto text-text-tertiary mb-3" />
        <h3 className="text-sm font-medium text-text-primary mb-1">No tasks found</h3>
        <p className="text-xs text-text-tertiary">
          {myTasks ? "You don't have any tasks assigned." : "No tasks match your filters."}
        </p>
      </div>
    );
  }

  // ---- Bulk Action Toolbar ----
  const bulkToolbar = (
    <Card variant="outlined" padding="sm" className="border-brand-200 dark:border-brand-800 bg-brand-50/50 dark:bg-brand-950/10 animate-in fade-in slide-in-from-top-2 duration-200">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-brand-700 dark:text-brand-400">
            {selectedTaskIds.size} task{pluralize(selectedTaskIds.size)} selected
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={toggleSelectAll}
            className="gap-1 px-2"
          >
            {isAllSelected ? "Deselect all" : "Select all"}
          </Button>
          <Button size="sm" variant="ghost" onClick={clearSelection} className="gap-1 px-2">
            <XIcon className="h-3 w-3" /> Clear
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={bulkAction ?? ""}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setBulkAction(e.target.value as any || null)}
            options={BULK_ACTIONS.map((a) => ({ value: a.value, label: a.label }))}
            className="w-auto min-w-[150px] text-xs"
          />

          {bulkAction === "status" && (
            <Select
              value={bulkStatus}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setBulkStatus(e.target.value as TaskStatus | "")}
              options={STATUS_OPTIONS.filter((s) => s.value !== "all")}
              className="w-auto min-w-[120px] text-xs"
            />
          )}
          {bulkAction === "priority" && (
            <Select
              value={bulkPriority}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setBulkPriority(e.target.value as TaskPriority | "")}
              options={PRIORITY_OPTIONS.filter((p) => p.value !== "all")}
              className="w-auto min-w-[120px] text-xs"
            />
          )}
          {(bulkAction === "assignee" || bulkAction === "category") && staff.length > 0 && (
            <Select
              value={bulkAssignee}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setBulkAssignee(e.target.value)}
              options={[
                { value: "", label: "None / Unassigned" },
                ...staff.map((s) => ({ value: s.id, label: s.full_name })),
              ]}
              className="w-auto min-w-[150px] text-xs"
            />
          )}

          <Button
            size="sm"
            variant="default"
            onClick={handleBulkAction}
            disabled={!isSomeSelected || !bulkAction}
            className="gap-1 font-medium"
          >
            Apply
          </Button>
        </div>
      </div>
    </Card>
  );

  return (
    <div className="space-y-4">
      {/* Bulk Action Toolbar (appears when items selected) */}
      {isSomeSelected && bulkToolbar}

      {/* Filters + Grouping Bar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-border-subtle pb-3">
        <div className="relative flex-1 min-w-[200px]">
          <SearchIcon className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <Input
            placeholder="Search tasks…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select
          value={statusFilter}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value as TaskStatus | "all")}
          options={STATUS_OPTIONS}
          className="w-[140px]"
        />

        <Select
          value={priorityFilter}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setPriorityFilter(e.target.value as TaskPriority | "all")}
          options={PRIORITY_OPTIONS}
          className="w-[140px]"
        />

        {staff.length > 0 && (
          <Select
            value={assigneeFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setAssigneeFilter(e.target.value as string | "all")}
            options={assigneeOptions}
            className="w-[150px]"
          />
        )}

        <Select
          value={groupBy}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setGroupBy(e.target.value as any)}
          options={GROUP_OPTIONS}
          className="w-[160px]"
        />

        <Button size="sm" variant="outline" onClick={loadTasks} className="gap-2">
          <RefreshCwIcon className="h-3.5 w-3.5" />
        </Button>
      </div>

      {groupBy !== "none" ? (
        /* Grouped view */
        groupedTasks!.map((group) => (
          <Card key={group.groupName} variant="default" padding="sm" className="overflow-hidden">
            <div className="flex items-center gap-2 mb-3 px-3 py-2 bg-neutral-50/50 dark:bg-neutral-800/30 border-b border-border-subtle dark:border-neutral-800">
              <div className="w-2 h-2 rounded-full bg-brand-600" />
              <h3 className="text-sm font-semibold text-text-primary">{group.groupName}</h3>
              <span className="ml-auto text-xs font-medium text-text-tertiary">{group.tasks.length} task{pluralize(group.tasks.length)}</span>
            </div>
            <div className="grid gap-2 p-3 {compact ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}">
              {group.tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  compact
                  selected={selectedTaskIds.has(task.id)}
                  onSelect={toggleSelect}
                  onComplete={handleComplete}
                  onReopen={handleComplete}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </Card>
        ))
      ) : (
        /* Ungrouped list view */
        <div className={cn("grid gap-3", compact ? "grid-cols-1" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3")}>
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              compact={compact}
              selected={selectedTaskIds.has(task.id)}
              onSelect={toggleSelect}
              onComplete={handleComplete}
              onReopen={handleComplete}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Category Management Section */}
      {categories.length > 0 && (
        <Card variant="outlined" padding="sm" className="border-brand-100/50 dark:border-brand-950/10">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TagIcon className="h-4 w-4 text-text-tertiary" />
              <h4 className="text-sm font-semibold text-text-primary">Task Categories</h4>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={handleNewCategory}
              className="gap-1"
            >
              <PlusIcon className="h-3 w-3" /> New
            </Button>
          </div>
          <div className="grid gap-2 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border-subtle dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/30"
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                <span className="text-sm text-text-primary truncate">{cat.name}</span>
                <div className="ml-auto flex gap-1">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditCategory(cat);
                    }}
                    className="text-text-secondary hover:text-brand-600 dark:hover:text-brand-400 p-1"
                    aria-label={`Edit ${cat.name}`}
                  >
                    <EditIcon className="h-3 w-3" />
                  </Button>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteCategory(cat);
                    }}
                    className="text-text-secondary hover:text-error-600 dark:hover:text-error-400 p-1"
                    aria-label={`Delete ${cat.name}`}
                  >
                    <Trash2Icon className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Edit Task Modal */}
      {editModalOpen && editTask && (
        <AssignTaskModal
          open={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          initialTask={{
            id: editTask.id,
            title: editTask.title,
            description: editTask.description,
            status: editTask.status,
            priority: editTask.priority,
            assignee_id: editTask.assignee_id,
            category_id: editTask.category_id,
            due_date: editTask.due_date,
            tags: editTask.tags,
          }}
          adminId={adminId ?? ""}
          adminName={adminName ?? ""}
          onSuccess={handleEditSaved}
        />
      )}

      {/* Category Management Modal */}
      {categoryModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setCategoryModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-2xl dark:border-neutral-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border-subtle p-5 sticky top-0 bg-surface dark:bg-neutral-800 z-10">
              <h3 className="text-lg font-semibold text-text-primary">
                {editingCategory ? "Edit Category" : "New Category"}
              </h3>
              <button
                onClick={() => setCategoryModalOpen(false)}
                className="p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                aria-label="Close"
              >
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCategorySave} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-primary">Category Name</label>
                <Input
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  placeholder="e.g. Follow-up, Outreach, Review"
                  className="bg-input"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-text-primary">Color</label>
                <div className="flex gap-2">
                  {["#6b7280", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444", "#10b981", "#ec4899", "#6366f1"].map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setCategoryColor(color)}
                      className={cn(
                        "w-8 h-8 rounded-full border-2 transition-colors",
                        categoryColor === color
                          ? "ring-2 ring-brand-500 dark:ring-brand-400 ring-offset-2"
                          : "border-transparent hover:border-neutral-300 dark:hover:border-neutral-600"
                      )}
                      style={{ backgroundColor: color }}
                      aria-label={`Select ${color} color`}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-4 border-t border-border-subtle">
                <Button type="button" variant="ghost" onClick={() => setCategoryModalOpen(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={!categoryName.trim()}
                  className="gap-2"
                >
                  {editingCategory ? "Save Changes" : "Create Category"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function pluralize(count: number): string {
  return count === 1 ? "" : "s";
}
