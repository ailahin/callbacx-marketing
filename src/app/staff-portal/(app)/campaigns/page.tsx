import { Metadata } from "next";
import { CampaignListClient } from "./CampaignListClient";

export const metadata: Metadata = {
  title: "Campaigns | CALLBACX Admin",
  description: "Manage all customer campaigns - create, track, and monitor campaign performance.",
};

export default async function CampaignsPage() {
  return <CampaignListClient />;
}