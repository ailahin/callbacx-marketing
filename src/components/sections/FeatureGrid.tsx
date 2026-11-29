"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/Card";
import { CheckIcon } from "@/components/ui/icons";

/**
 * FeatureCard - premium feature/service card with icon
 */
export interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  details?: string[];
  href?: string;
  variant?: "default" | "elevated" | "outlined";
  className?: string;
  /** Optional index used to render a subtle step number in the corner. */
  index?: number;
}

export function FeatureCard({
  icon,
  title,
  description,
  details,
  href,
  variant = "default",
  className,
  index,
}: FeatureCardProps) {
  return (
    <Card
      asChild={!!href}
      variant={variant}
      className={cn(
        "group relative h-full overflow-hidden flex flex-col border border-border-subtle dark:border-neutral-800 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-brand-200 dark:hover:border-brand-800 transition-all duration-300",
        className
      )}
    >
      {href ? (
        <a
          href={href}
          className="block h-full"
          aria-label={title}
        >
          <FeatureCardContent icon={icon} title={title} description={description} details={details} index={index} />
        </a>
      ) : (
        <FeatureCardContent icon={icon} title={title} description={description} details={details} index={index} />
      )}
    </Card>
  );
}

function FeatureCardContent({
  icon,
  title,
  description,
  details,
  index,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  details?: string[];
  index?: number;
}) {
  return (
    <div className="relative flex flex-col h-full p-6">
      {/* Top accent line */}
      <span
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-600 via-accent-500 to-brand-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        aria-hidden="true"
      />

      {/* Step number */}
      {typeof index === "number" && (
        <span
          className="pointer-events-none absolute right-5 top-5 text-3xl font-bold tabular-nums text-brand-100 dark:text-neutral-800 select-none"
          aria-hidden="true"
        >
          {String(index + 1).padStart(2, "0")}
        </span>
      )}

      {/* Icon */}
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-accent-500 text-white shadow-brand ring-1 ring-white/20 mb-5 group-hover:scale-105 transition-transform duration-300">
        {icon}
      </div>

      <h3 className="text-lg font-semibold text-text-primary mb-2 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
        {title}
      </h3>

      <p className="text-sm text-text-secondary leading-relaxed flex-1 mb-5">
        {description}
      </p>

      {details && details.length > 0 && (
        <ul className="space-y-2 flex-1">
          {details.map((detail, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-text-secondary">
              <span className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-sage-100 text-sage-600 dark:bg-sage-900/50 dark:text-sage-400">
                <CheckIcon className="h-2.5 w-2.5" />
              </span>
              <span>{detail}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

FeatureCard.displayName = "FeatureCard";

/**
 * FeatureGrid - responsive grid of feature cards
 */
export interface FeatureGridProps {
  items: FeatureCardProps[];
  className?: string;
  cols?: { base?: number; sm?: number; md?: number; lg?: number };
}

const baseColClass: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
};

const smColClass: Record<number, string> = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
};

const lgColClass: Record<number, string> = {
  1: "lg:grid-cols-1",
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
};

export function FeatureGrid({
  items,
  className,
  cols = { base: 1, sm: 2, lg: 3 },
}: FeatureGridProps) {
  const base = cols.base ?? 1;
  const sm = cols.sm ?? base;
  const lg = cols.lg ?? sm;

  return (
    <div
      className={cn(
        "grid gap-6",
        baseColClass[base],
        smColClass[sm],
        lgColClass[lg],
        className
      )}
    >
      {items.map((item, index) => (
        <FeatureCard key={index} index={index} {...item} />
      ))}
    </div>
  );
}

FeatureGrid.displayName = "FeatureGrid";