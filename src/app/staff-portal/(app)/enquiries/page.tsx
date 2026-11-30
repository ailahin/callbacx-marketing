import { Metadata } from "next";
import { EnquiriesClient } from "./EnquiriesClient";

export const metadata: Metadata = {
  title: "Enquiries | CALLBACX Admin",
  description: "Manage influencer and brand enquiries - review, assign, and track enquiries.",
};

export default function EnquiriesPage() {
  return <EnquiriesClient />;
}