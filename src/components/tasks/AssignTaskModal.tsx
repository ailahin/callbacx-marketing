"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import {
  createTask,
  updateTask,
  listTaskCategories,
  listTaskTemplates,
  createTaskFromTemplate,
  getStaffForTaskAssignment,
  type TaskStatus,
  type TaskPriority,
  type TaskCategory,
  type TaskTemplate,
} from "@/app/staff-portal/(app)/tasks/action";
import {
  PlusIcon,
  X,
  ClockIcon,
  UserIcon,
  TagIcon,
  CalendarIcon,
} from "lucide-react";

// Re-export icons for consumers
export { PlusIcon, X as XIcon, ClockIcon, UserIcon, TagIcon, CalendarIcon };

interface AssignTaskModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  /** Pre-fill related entity (e.g. when opening from an enquiry detail) */
  relatedType?: string;
  relatedId?: string;
  /** Optional existing task to edit */
  initialTask?: {
    id: string;
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    assignee_id: string | null;
    due_date: string | null;
    tags: string[];
  };
  adminId: string;
  adminName: string;
}

const PRIORITY_OPTIONS: Array<{ value: TaskPriority; label: string }> = [
  { value: "urgent", label: "Urgent" },
  { value: "high", label: "High" },
  { value: "normal", label: "Normal" },
  { value: "low", label: "Low" },
];

export function AssignTaskModal({
  open,
  onClose,
  onSuccess,
  relatedType,
  relatedId,
  initialTask,
  adminId,
  adminName,
}: AssignTaskModalProps) {
  const [isOpen, setIsOpen] = React.useState(open);
  const [isEditing, setIsEditing] = React.useState(!!initialTask);
  const [staff, setStaff] = React.useState<Array<{ id: string; full_name: string; email: string }>>([]);
  const [categories, setCategories] = React.useState<TaskCategory[]>([]);
  const [templates, setTemplates] = React.useState<TaskTemplate[]>([]);
  const [templateId, setTemplateId] = React.useState<string | "">("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const tagsInputRef = React.useRef<HTMLInputElement>(null);

  // Form state
  const [title, setTitle] = React.useState(initialTask?.title ?? "");
  const [description, setDescription] = React.useState(initialTask?.description ?? "");
  const [priority, setPriority] = React.useState(initialTask?.priority ?? "normal");
  const [assigneeId, setAssigneeId] = React.useState(initialTask?.assignee_id ?? "");
  const [categoryId, setCategoryId] = React.useState(initialTask?.category_id ?? "");
  const [dueDate, setDueDate] = React.useState(initialTask?.due_date ?? "");
  const [tags, setTags] = React.useState<string[]>(initialTask?.tags ?? []);

  React.useEffect(() => {
    setIsOpen(open);
  }, [open]);

  React.useEffect(() => {
    if (!isOpen) return;
    loadStaff();
    loadCategories();
    loadTemplates();
  }, [isOpen]);

  const loadStaff = async () => {
    try {
      const result = await getStaffForTaskAssignment();
      if (!result.error) {
        setStaff(result.data);
      }
    } catch {
      // Silently fail
    }
  };

  const loadCategories = async () => {
    try {
      const result = await listTaskCategories({});
      if (!result.error) {
        setCategories(result.data);
      }
    } catch {
      // Silently fail
    }
  };

  const loadTemplates = async () => {
    try {
      const result = await listTaskTemplates({});
      if (!result.error) {
        setTemplates(result.data);
      }
    } catch {
      // Silently fail
    }
  };

  const handleTemplateChange = (value: string) => {
    if (!value || value === "") return;
    const template = templates.find((t) => t.id === value);
    if (!template) return;
    setTemplateId(value);
    setTitle(template.title_template);
    setDescription(template.description ?? "");
    setPriority(template.priority);
    setCategoryId(template.category_id ?? "");
    setTags(Array.isArray(template.tags) ? template.tags : []);
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const tag = e.currentTarget.value.trim();
      if (tag && !tags.includes(tag)) {
        setTags([...tags, tag]);
        e.currentTarget.value = "";
        tagsInputRef.current?.focus();
      }
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isEditing && initialTask) {
        const result = await updateTask(
          {
            id: initialTask.id,
            title: title.trim(),
            description: description.trim() || undefined,
            priority,
            assignee_id: assigneeId || null,
            category_id: categoryId || null,
            due_date: dueDate || null,
            tags,
          },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      } else {
        const result = await createTask(
          {
            title: title.trim(),
            description: description.trim() || undefined,
            priority,
            assignee_id: assigneeId || undefined,
            category_id: categoryId || undefined,
            due_date: dueDate || undefined,
            related_type: relatedType,
            related_id: relatedId,
            tags,
          },
          adminId,
          adminName
        );
        if (result.error) throw new Error(result.error);
      }

      setIsOpen(false);
      onClose();
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save task");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border-subtle bg-surface dark:bg-neutral-800 shadow-2xl dark:border-neutral-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-subtle p-5 sticky top-0 bg-surface dark:bg-neutral-800 z-10">
          <div>
            <h2 className="text-lg font-semibold text-text-primary">
              {isEditing ? "Edit Task" : "Create New Task"}
            </h2>
            <p className="text-xs text-text-secondary">
              {isEditing ? "Modify task details and assignee." : "Assign a task to a team member."}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-primary">Task Title</label>
            <Input
              value={title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
              placeholder="e.g. Follow up with brand enquirer"
              className="bg-input"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-text-primary">Description</label>
            <Textarea
              value={description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
              placeholder="Add details about what needs to be done…"
              rows={4}
              className="bg-input"
            />
          </div>

          {/* Template Selector */}
          {templates.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-primary">Task Template</label>
              <p className="text-xs text-text-tertiary">
                Start from a saved template to create tasks faster.
              </p>
              <Select
                value={templateId}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleTemplateChange(e.target.value)}
                options={[
                  { value: "", label: "No Template" },
                  ...templates.map((t) => ({ value: t.id, label: t.name })),
                ]}
                className="bg-input"
              />
            </div>
          )}

          {/* Priority & Assignee Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-primary">Priority</label>
              <Select
                value={priority}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setPriority(e.target.value as TaskPriority)}
                options={PRIORITY_OPTIONS}
                className="bg-input"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-primary">Assign To</label>
              <Select
                value={assigneeId}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setAssigneeId(e.target.value)}
                options={[
                  { value: "", label: "Unassigned" },
                  ...staff.map((s) => ({ value: s.id, label: `${s.full_name} (${s.email})` })),
                ]}
                className="bg-input"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-primary">Category</label>
              <Select
                value={categoryId}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setCategoryId(e.target.value)}
                options={[
                  { value: "", label: "No Category" },
                  ...categories.map((c) => ({ value: c.id, label: c.name })),
                ]}
                className="bg-input"
              />
            </div>
          </div>

          {/* Due Date & Tags Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-primary">Due Date</label>
              <Input
                type="datetime-local"
                value={dueDate}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDueDate(e.target.value)}
                className="bg-input"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-text-primary">Tags</label>
              <div className="flex w-full rounded-lg border border-border-subtle bg-input px-3 py-2 focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-500/20 transition-all">
                <input
                  ref={tagsInputRef}
                  type="text"
                  defaultValue=""
                  onKeyDown={handleAddTag}
                  placeholder="Type a tag and press Enter"
                  className="flex-1 bg-transparent border-none outline-none text-sm text-text-secondary"
                />
                {tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    size="sm"
                    removable
                    onRemove={() => handleRemoveTag(tag)}
                    className="mr-1.5 mb-1.5"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Related Entity Info */}
          {relatedType && relatedId && (
            <div className="rounded-lg border border-border-subtle bg-neutral-50/50 dark:bg-neutral-800/30 p-3 dark:border-neutral-700">
              <div className="flex items-center gap-2 text-xs text-text-tertiary mb-1">
                <LinkIcon className="h-3 w-3" />
                <span>Related to:</span>
                <span className="font-medium text-text-secondary capitalize">{relatedType}</span>
                <span className="text-neutral-400">•</span>
                <span className="font-mono text-[10px] truncate max-w-xs">{relatedId}</span>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-3 text-error-700 dark:text-error-400 text-sm">
              {error}
            </div>
          )}

          {/* Footer */}
          <div className="flex justify-end gap-2 pt-4 border-t border-border-subtle">
            <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !title.trim()}
              className="gap-2"
            >
              {loading ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Saving…
                </>
              ) : (
                <>
                  <PlusIcon className="h-4 w-4" />
                  {isEditing ? "Save Changes" : "Create Task"}
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Re-export LinkIcon for consumers who may want it
function LinkIcon({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.19 8.688a4 4 0 011.242 7.244l-4.5 4.5a4 4 0 01-5.656-5.656l1.91-1.91M10.81 15.312a4 4 0 01-1.242-7.244l4.5-4.5a4 4 0 015.656 5.656l-1.91 1.91" />
    </svg>
  );
}
