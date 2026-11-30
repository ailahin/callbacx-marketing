import { Metadata } from "next";
import { getCurrentAdmin } from "@/lib/auth/current-admin";
import { CampaignListClient } from "./CampaignListClient";

export const metadata: Metadata = {
  title: "Campaigns | CALLBACX Admin",
  description: "Manage all customer campaigns - create, track, and monitor campaign performance.",
};

export default async function CampaignsPage() {
  const { data: admin } = await getCurrentAdmin();
  return (
    <CampaignListClient
      adminId={admin?.id ?? ""}
      adminName={admin?.fullName ?? "Admin User"}
    />
  );
}
