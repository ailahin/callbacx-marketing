import type { Metadata } from "next";
import { AdminLayout } from "@/components/admin/AdminLayout";

export const metadata: Metadata = {
  title: "Staff Portal | CALLBACX MARKETING",
  description: "Manage campaigns, view reports, and export data — secure staff interface for CALLBACX MARKETING.",
  openGraph: {
    title: "Staff Portal | CALLBACX MARKETING",
    description: "Secure staff interface for managing campaigns and generating reports.",
    type: "website",
  },
};

export default function StaffPortalRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminLayout>{children}</AdminLayout>;
}
