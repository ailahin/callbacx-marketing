"use client";

import * as React from "react";
import { PageHero } from "@/components/sections/PageHero";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import {
  listTasks,
  completeTask,
  deleteTask,
  createTask,
  getTaskStats,
  getStaffForTaskAssignment,
  type Task,
  type TaskStatus,
  type TaskPriority,
} from "@/app/staff-portal/(app)/tasks/action";
import { TaskList } from "@/components/tasks/TaskList";
import { AssignTaskModal } from "@/components/tasks/AssignTaskModal";
import { KanbanBoard } from "@/components/tasks/KanbanBoard";
import {
  PlusIcon,
  ClockIcon,
  CheckCircleIcon,
  AlertTriangleIcon,
  UserIcon,
  MailIcon,
  LayoutList,
  KanbanIcon,
} from "lucide-react";

interface TasksListClientProps {
  adminId: string;
  adminName: string;
}

const STATUS_CONFIG: Record<TaskStatus, { label: string; variant: string }> = {
  todo: { label: "To Do", variant: "default" },
  in_progress: { label: "In Progress", variant: "info" },
  blocked: { label: "Blocked", variant: "error" },
  done: { label: "Done", variant: "success" },
  cancelled: { label: "Cancelled", variant: "default" },
};

export function TasksListClient({ adminId, adminName }: TasksListClientProps) {
  const [taskModalOpen, setTaskModalOpen] = React.useState(false);
  const [stats, setStats] = React.useState<{
    total: number;
    todo: number;
    in_progress: number;
    blocked: number;
    done: number;
    overdue: number;
  } | null>(null);
  const [statsLoading, setStatsLoading] = React.useState(true);
  const [viewMode, setViewMode] = React.useState<"list" | "board">("list");

  const loadStats = async () => {
    try {
      const result = await getTaskStats();
      if (!result.error) {
        setStats(result.data);
      }
    } catch {
      // Silently fail
    } finally {
      setStatsLoading(false);
    }
  };

  React.useEffect(() => {
    loadStats();
  }, []);

  const handleTaskChange = () => {
    loadStats();
  };

  return (
    <div className="space-y-8">
      <PageHero
        title="Task Management"
        description="Create, assign, and track tasks for your team across enquiries and campaigns."
        imagePosition="none"
      />

      {/* Stats Cards */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card padding="sm" className="bg-surface border border-border-subtle">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-secondary">Total Tasks</p>
                <p className="text-2xl font-bold text-text-primary">{stats.total}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-brand-100 dark:bg-brand-950/20 flex items-center justify-center text-brand-600 dark:text-brand-400">
                <MailIcon className="h-5 w-5" />
              </div>
            </div>
          </Card>

          <Card padding="sm" className="bg-surface border border-border-subtle">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-secondary">To Do</p>
                <p className="text-2xl font-bold text-text-primary">{stats.todo}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-warning-100 dark:bg-warning-950/20 flex items-center justify-center text-warning-600 dark:text-warning-400">
                <ClockIcon className="h-5 w-5" />
              </div>
            </div>
          </Card>

          <Card padding="sm" className="bg-surface border border-border-subtle">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-secondary">In Progress</p>
                <p className="text-2xl font-bold text-text-primary">{stats.in_progress}</p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-info-100 dark:bg-info-950/20 flex items-center justify-center text-info-600 dark:text-info-400">
                <ClockIcon className="h-5 w-5" />
              </div>
            </div>
          </Card>

          <Card padding="sm" className="bg-surface border border-border-subtle">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-text-secondary">Completed</p>
                <p className="text-2xl font-bold text-success-600 dark:text-success-400">
                  {stats.done}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-success-100 dark:bg-success-950/20 flex items-center justify-center text-success-600 dark:text-success-400">
                <CheckCircleIcon className="h-5 w-5" />
              </div>
            </div>
          </Card>
        </div>
      )}

      <SectionTitle title="All Tasks" textAlign="left" />

      {/* View Toggle + Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={viewMode === "list" ? "default" : "outline"}
            onClick={() => setViewMode("list")}
            className="gap-2"
          >
            <LayoutList className="h-3.5 w-3.5" />
            List
          </Button>
          <Button
            size="sm"
            variant={viewMode === "board" ? "default" : "outline"}
            onClick={() => setViewMode("board")}
            className="gap-2"
          >
            <KanbanIcon className="h-3.5 w-3.5" />
            Board
          </Button>
        </div>

        <Button
          onClick={() => setTaskModalOpen(true)}
          className="gap-2"
        >
          <PlusIcon className="h-4 w-4" />
          New Task
        </Button>
      </div>

      {viewMode === "list" ? (
        <TaskList
          adminId={adminId}
          adminName={adminName}
          onChange={handleTaskChange}
        />
      ) : (
        <KanbanBoard
          adminId={adminId}
          adminName={adminName}
          onChange={handleTaskChange}
        />
      )}

      {/* Create Task Modal */}
      {taskModalOpen && (
        <AssignTaskModal
          open={taskModalOpen}
          onClose={() => setTaskModalOpen(false)}
          adminId={adminId}
          adminName={adminName}
          onSuccess={handleTaskChange}
        />
      )}
    </div>
  );
}
