import { Metadata } from "next";
import { getCurrentAdmin } from "@/lib/auth/current-admin";
import { ContactsListClient } from "./ContactsListClient";

export const metadata: Metadata = {
  title: "Contacts | CALLBACX Admin",
  description: "Manage people you email — track email, company, phone, and email history.",
};

export default async function ContactsPage() {
  const { data: admin } = await getCurrentAdmin();
  return (
    <ContactsListClient
      adminId={admin?.id ?? ""}
      adminName={admin?.fullName ?? "Admin User"}
    />
  );
}
