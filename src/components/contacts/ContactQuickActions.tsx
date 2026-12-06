"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { Mail as MailIcon, Phone as PhoneIcon, Copy as CopyIcon } from "lucide-react";

interface ContactQuickActionsProps {
  contact: {
    email: string;
    phone: string | null;
  };
  onEmail?: (contact: { email: string; phone: string | null }) => void;
  onCall?: (contact: { email: string; phone: string | null }) => void;
  onCopyEmail?: (contact: { email: string; phone: string | null }) => void;
  onCopyPhone?: (contact: { email: string; phone: string | null }) => void;
  size?: "sm" | "default";
}

export function ContactQuickActions({
  contact,
  onEmail,
  onCall,
  onCopyEmail,
  onCopyPhone,
  size = "sm",
}: ContactQuickActionsProps) {
  const handleEmail = () => {
    onEmail?.(contact);
  };

  const handleCall = () => {
    if (contact.phone) {
      window.location.href = `tel:${contact.phone}`;
    }
    onCall?.(contact);
  };

  const handleCopyEmail = () => {
    if (navigator.clipboard && contact.email) {
      navigator.clipboard.writeText(contact.email);
    }
    onCopyEmail?.(contact);
  };

  const handleCopyPhone = () => {
    if (navigator.clipboard && contact.phone) {
      navigator.clipboard.writeText(contact.phone);
    }
    onCopyPhone?.(contact);
  };

  const btnSize = size === "sm" ? "icon-sm" : "icon";

  return (
    <div className="flex flex-wrap gap-1.5">
      {contact.email && (
        <Button
          size={btnSize}
          variant="outline"
          onClick={handleEmail}
          className="text-text-secondary hover:text-brand-600 dark:hover:text-brand-400 hover:border-brand-300 dark:hover:border-brand-800"
          aria-label={`Email ${contact.email}`}
        >
          <MailIcon className="h-3.5 w-3.5" />
        </Button>
      )}
      {contact.phone && (
        <Button
          size={btnSize}
          variant="outline"
          onClick={handleCall}
          className="text-text-secondary hover:text-green-600 dark:hover:text-green-400 hover:border-green-300 dark:hover:border-green-800"
          aria-label={`Call ${contact.phone}`}
        >
          <PhoneIcon className="h-3.5 w-3.5" />
        </Button>
      )}
      {contact.email && (
        <Button
          size={btnSize}
          variant="outline"
          onClick={handleCopyEmail}
          className="text-text-secondary hover:text-brand-600 dark:hover:text-brand-400"
          aria-label={`Copy ${contact.email}`}
        >
          <CopyIcon className="h-3.5 w-3.5" />
        </Button>
      )}
      {contact.phone && (
        <Button
          size={btnSize}
          variant="outline"
          onClick={handleCopyPhone}
          className="text-text-secondary hover:text-brand-600 dark:hover:text-brand-400"
          aria-label={`Copy ${contact.phone}`}
        >
          <CopyIcon className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
}
