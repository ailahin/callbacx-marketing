import type { Metadata } from "next";
import { AdminLayout } from "@/components/admin/AdminLayout";

export const metadata: Metadata = {
  title: "Staff Portal | CALLBACX MARKETING",
  description: "Manage campaigns, view reports, and export data — secure staff interface for CALLBACX MARKETING.",
};

export default function AppRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminLayout>{children}</AdminLayout>;
}
