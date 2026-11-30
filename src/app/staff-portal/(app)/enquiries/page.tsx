import { Metadata } from "next";
import { getCurrentAdmin } from "@/lib/auth/current-admin";
import { EnquiriesClient } from "./EnquiriesClient";

export const metadata: Metadata = {
  title: "Enquiries | CALLBACX Admin",
  description: "Manage influencer and brand enquiries - review, assign, and track enquiries.",
};

export default async function EnquiriesPage() {
  const { data: admin } = await getCurrentAdmin();
  return (
    <EnquiriesClient
      adminId={admin?.id ?? ""}
      adminName={admin?.fullName ?? "Admin User"}
    />
  );
}
