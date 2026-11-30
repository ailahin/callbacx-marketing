import { Metadata } from "next";
import { notFound } from "next/navigation";
import { CampaignDetailClient } from "./CampaignDetailClient";
import { getCampaign } from "../action";
import { getCurrentAdmin } from "@/lib/auth/current-admin";

interface CampaignDetailPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "Campaign Detail | CALLBACX Admin",
  description: "View and manage campaign details.",
};

export default async function CampaignDetailPage({ params }: CampaignDetailPageProps) {
  const { id } = await params;
  const { data, error } = await getCampaign(id);
  const { data: admin } = await getCurrentAdmin();

  if (error || !data) {
    notFound();
  }

  return (
    <CampaignDetailClient
      initialCampaign={data}
      adminId={admin?.id ?? ""}
    />
  );
}
