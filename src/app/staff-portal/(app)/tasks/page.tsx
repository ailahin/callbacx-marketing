import { Metadata } from "next";
import { getCurrentAdmin } from "@/lib/auth/current-admin";
import { TasksListClient } from "./TasksListClient";

export const metadata: Metadata = {
  title: "Tasks | CALLBACX Admin",
  description: "Manage team tasks, assignments, and priorities across enquiries and campaigns.",
};

export default async function TasksPage() {
  const { data: admin } = await getCurrentAdmin();
  return (
    <TasksListClient
      adminId={admin?.id ?? ""}
      adminName={admin?.fullName ?? "Admin User"}
    />
  );
}
