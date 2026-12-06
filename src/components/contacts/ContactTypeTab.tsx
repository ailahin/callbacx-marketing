"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export interface ContactTypeTabProps {
  active: "brand" | "influencer";
  onChange: (type: "brand" | "influencer") => void;
  brandCount?: number;
  influencerCount?: number;
}

export function ContactTypeTab({
  active,
  onChange,
  brandCount,
  influencerCount,
}: ContactTypeTabProps) {
  return (
    <div className="flex w-full items-center justify-center gap-1 rounded-lg border border-border-subtle bg-neutral-50/50 dark:bg-neutral-800/30 dark:border-neutral-800">
      <Button
        size="sm"
        variant={active === "brand" ? "default" : "outline"}
        onClick={() => onChange("brand")}
        className="flex-1 rounded-none gap-2 text-xs font-medium capitalize"
      >
        Brand
        {brandCount !== undefined && (
          <span className="ml-auto text-[10px] bg-current/20 px-1.5 py-0.5 rounded">
            {brandCount}
          </span>
        )}
      </Button>
      <Button
        size="sm"
        variant={active === "influencer" ? "default" : "outline"}
        onClick={() => onChange("influencer")}
        className="flex-1 rounded-none gap-2 text-xs font-medium capitalize"
      >
        Influencer
        {influencerCount !== undefined && (
          <span className="ml-auto text-[10px] bg-current/20 px-1.5 py-0.5 rounded">
            {influencerCount}
          </span>
        )}
      </Button>
    </div>
  );
}
