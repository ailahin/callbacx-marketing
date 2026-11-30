import type { Metadata } from "next";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { getCurrentAdmin } from "@/lib/auth/current-admin";

export const metadata: Metadata = {
  title: "Staff Portal | CALLBACX MARKETING",
  description: "Manage campaigns, view reports, and export data securely — staff interface for CALLBACX MARKETING.",
};

export default async function AppRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: admin } = await getCurrentAdmin();

  return (
    <AdminLayout
      userName={admin?.fullName ?? "Admin User"}
      userRole={admin?.role ?? "Administrator"}
    >
      {children}
    </AdminLayout>
  );
}
