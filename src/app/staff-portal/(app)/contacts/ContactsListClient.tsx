"use client";

import * as React from "react";
import { PageHero } from "@/components/sections/PageHero";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { cn } from "@/lib/utils";
import { ContactList } from "@/components/contacts/ContactList";

interface ContactsListClientProps {
  adminId: string;
  adminName: string;
}

export function ContactsListClient({ adminId, adminName }: ContactsListClientProps) {
  return (
    <div className="space-y-8">
      <PageHero
        title="Contact Management"
        description="Store and manage people you email. Track email, company, phone, tags, and email history."
        imagePosition="none"
      />

      <SectionTitle title="Your Contacts" textAlign="left" />

      {/* Contact List */}
      <ContactList
        adminId={adminId}
        adminName={adminName}
        onChange={() => {
          // Refresh handled internally via refreshKey
        }}
      />
    </div>
  );
}
