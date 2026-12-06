"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import {
  listTasks,
  updateTask,
  completeTask,
  type Task,
  type TaskStatus,
} from "@/app/staff-portal/(app)/tasks/action";
import { TaskCard } from "./TaskCard";
import {
  ClockIcon,
  AlertTriangleIcon,
  CheckCircleIcon,
  PlusIcon,
} from "lucide-react";

const KANBAN_COLUMNS: Array<{ id: TaskStatus; label: string; icon: React.ElementType; color: string }> = [
  { id: "todo", label: "To Do", icon: ClockIcon, color: "text-neutral-600 dark:text-neutral-400" },
  { id: "in_progress", label: "In Progress", icon: ClockIcon, color: "text-blue-600 dark:text-blue-400" },
  { id: "blocked", label: "Blocked", icon: AlertTriangleIcon, color: "text-red-600 dark:text-red-400" },
  { id: "done", label: "Done", icon: CheckCircleIcon, color: "text-green-600 dark:text-green-400" },
];

interface KanbanBoardProps {
  adminId: string;
  adminName: string;
  onChange?: () => void;
}

export function KanbanBoard({ adminId, adminName, onChange }: KanbanBoardProps) {
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [refreshKey, setRefreshKey] = React.useState(0);
  const [draggingTask, setDraggingTask] = React.useState<Task | null>(null);
  const [dragOverColumn, setDragOverColumn] = React.useState<TaskStatus | null>(null);

  const loadTasks = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listTasks({ limit: 200, offset: 0 });
      if (result.error) throw new Error(result.error);
      setTasks(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, [refreshKey]);

  React.useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const columns = React.useMemo(() => {
    const colMap = new Map<KANBAN_COLUMNS[number]["id"], Task[]>();
    KANBAN_COLUMNS.forEach((c) => colMap.set(c.id, []));
    tasks.forEach((t) => {
      const col = colMap.get(t.status);
      if (col) col.push(t);
    });
    return KANBAN_COLUMNS.map((c) => ({ ...c, tasks: colMap.get(c.id) ?? [] }));
  }, [tasks]);

  const handleDragStart = (task: Task) => {
    setDraggingTask(task);
  };

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    setDragOverColumn(status);
  };

  const handleDrop = async (e: React.DragEvent, status: TaskStatus) => {
    e.preventDefault();
    setDragOverColumn(null);
    if (!draggingTask || draggingTask.status === status) {
      setDraggingTask(null);
      return;
    }

    try {
      const result = await updateTask(
        { id: draggingTask.id, status },
        adminId,
        adminName
      );
      if (result.error) throw new Error(result.error);
      setRefreshKey((k) => k + 1);
      onChange?.();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to move task");
    } finally {
      setDraggingTask(null);
    }
  };

  const handleDragEnd = () => {
    setDraggingTask(null);
    setDragOverColumn(null);
  };

  const handleComplete = (task: Task) => {
    completeTask(task.id, adminId, adminName, true).then((result) => {
      if (result.error) alert(result.error);
      else {
        setRefreshKey((k) => k + 1);
        onChange?.();
      }
    });
  };

  const handleReopen = (task: Task) => {
    completeTask(task.id, adminId, adminName, false).then((result) => {
      if (result.error) alert(result.error);
      else {
        setRefreshKey((k) => k + 1);
        onChange?.();
      }
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex items-center gap-2 text-text-secondary">
          <ClockIcon className="h-5 w-5 animate-spin" />
          <span>Loading board…</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-error-200 bg-error-50 dark:bg-error-900/10 p-4 text-error-700 dark:text-error-400 text-sm">
        {error}
      </div>
    );
  }

  React.useEffect(() => {
    return () => {
      // Cleanup: reset drag state on unmount
      setDraggingTask(null);
      setDragOverColumn(null);
    };
  }, []);

  return (
    <div
      onDragEnd={handleDragEnd}
      onDragLeave={() => setDragOverColumn(null)}
      className="space-y-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-text-primary">Task Board</h2>
        <Button onClick={() => setRefreshKey((k) => k + 1)} size="sm" variant="outline">
          <ClockIcon className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div
        className="flex flex-col gap-4 md:flex-row md:gap-4 min-h-[600px]"
        style={{ touchAction: "none" }}
      >
        {columns.map((column) => {
          const isDraggingOver = dragOverColumn === column.id && draggingTask !== null;
          return (
            <Card
              key={column.id}
              className={cn(
                "flex flex-col min-w-[280px] flex-1",
                isDraggingOver && "border-2 border-brand-500 dark:border-brand-400 shadow-lg shadow-brand/20"
              )}
            >
              <CardHeader
                className="pb-2"
                title={column.label}
                description={String(column.tasks.length)}
                action={
                  <div className="flex items-center gap-2">
                    <div className={cn("h-2.5 w-2.5 rounded-full", column.id === "done" ? "bg-green-500" : "")} />
                  </div>
                }
              />
              <div className="flex-1 min-h-0">
                <div
                  className="min-h-[100px] flex-1"
                  onDragOver={(e) => handleDragOver(e, column.id)}
                  onDrop={(e) => handleDrop(e, column.id)}
                >
                  <div className="space-y-2 p-3">
                    {column.tasks.map((task) => (
                      <div
                        key={task.id}
                        onDragStart={(e) => {
                          handleDragStart(task);
                          e.dataTransfer.setData("text/plain", task.id);
                        }}
                        draggable={true}
                        className={cn(
                          "cursor-move",
                          draggingTask?.id === task.id ? "opacity-50 scale-95" : ""
                        )}
                      >
                        <TaskCard
                          task={task}
                          compact
                          onComplete={handleComplete}
                          onReopen={handleReopen}
                        />
                      </div>
                    ))}
                    {column.tasks.length === 0 && (
                      <div className="h-8 flex items-center justify-center text-text-tertiary text-xs">
                        Empty
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
