"use client";

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { ArrowRightIcon, CheckIcon, MailIcon } from "@/components/ui/icons";

/**
 * CTABand - premium call-to-action section band
 */
export interface CTABandProps {
  title: string;
  description?: string;
  /** Small label shown above the title. */
  eyebrow?: string;
  /** Short supporting highlights rendered as pills below the description. */
  features?: string[];
  primary?: { label: string; href: string; icon?: React.ReactNode };
  secondary?: { label: string; href: string };
  className?: string;
  inverted?: boolean;
}

export function CTABand({
  title,
  description,
  eyebrow,
  features,
  primary,
  secondary,
  className,
  inverted = false,
}: CTABandProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden py-24 lg:py-32",
        inverted
          ? "bg-gradient-to-br from-brand-600 via-brand-600 to-brand-700 text-neutral-0"
          : "bg-surface border-t border-border-subtle dark:border-neutral-800",
        className
      )}
    >
      {/* Decorative background accents */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {inverted ? (
          <>
            <div className="absolute -top-24 -left-16 h-72 w-72 rounded-full bg-accent-500/20 blur-3xl" />
            <div className="absolute -bottom-32 -right-10 h-80 w-80 rounded-full bg-brand-400/25 blur-3xl" />
          </>
        ) : (
          <div className="absolute -top-24 right-0 h-72 w-72 rounded-full bg-brand-100/40 blur-3xl dark:bg-brand-950/20" />
        )}
      </div>

      <div className="mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto space-y-5">
          {eyebrow && (
            <span
              className={cn(
                "inline-flex items-center rounded-full px-3.5 py-1 text-xs font-semibold uppercase tracking-wider",
                inverted
                  ? "bg-neutral-0/15 text-neutral-0 ring-1 ring-neutral-0/25"
                  : "bg-brand-50 text-brand-700 ring-1 ring-brand-200/60 dark:bg-brand-950/40 dark:text-brand-300 dark:ring-brand-800/50"
              )}
            >
              {eyebrow}
            </span>
          )}
          <h2 className={cn("text-h2 font-bold tracking-tight leading-snug", inverted ? "text-neutral-0" : "text-text-primary")}>
            {title}
          </h2>
          {description && (
            <p className={cn("text-lg leading-relaxed max-w-xl mx-auto", inverted ? "text-brand-100" : "text-text-secondary")}>
              {description}
            </p>
          )}

          {features && features.length > 0 && (
            <ul className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              {features.map((feature, i) => (
                <li
                  key={i}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium",
                    inverted
                      ? "bg-neutral-0/10 text-neutral-0 ring-1 ring-neutral-0/20"
                      : "bg-surface-subtle text-text-secondary ring-1 ring-border-subtle dark:ring-neutral-800"
                  )}
                >
                  <CheckIcon className={cn("h-3.5 w-3.5", inverted ? "text-accent-300" : "text-sage-600 dark:text-sage-400")} />
                  {feature}
                </li>
              ))}
            </ul>
          )}
        </div>

        {(primary || secondary) && (
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            {primary && (
              <Button
                asChild
                size="lg"
                variant={inverted ? "outline" : "primary"}
                leftIcon={primary.icon}
                className={
                  inverted
                    ? "border-2 border-white bg-transparent text-white hover:border-white hover:bg-white hover:text-brand-700 focus-visible:ring-white focus-visible:ring-offset-brand-700 dark:border-white dark:text-white dark:hover:bg-white dark:hover:text-brand-700"
                    : undefined
                }
              >
                <Link href={primary.href}>{primary.label}</Link>
              </Button>
            )}
            {secondary && (
              <Button
                asChild
                size="lg"
                variant="outline"
                leftIcon={<ArrowRightIcon className="h-4 w-4" />}
                className={
                  inverted
                    ? "border-2 border-white bg-white text-brand-700 hover:border-white hover:bg-brand-50 hover:text-brand-700 focus-visible:ring-white focus-visible:ring-offset-brand-700 dark:border-white dark:bg-white dark:text-brand-700 dark:hover:bg-brand-50 dark:hover:text-brand-700"
                    : undefined
                }
              >
                <Link href={secondary.href}>{secondary.label}</Link>
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

CTABand.displayName = "CTABand";

/**
 * MailCTA - lightweight email-first contact band
 */
export interface MailCTAProps {
  title: string;
  description?: string;
  email?: string;
  className?: string;
}

export function MailCTA({ title, description, email, className }: MailCTAProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden py-24 lg:py-32",
        className
      )}
    >
      <div className="mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="rounded-3xl bg-surface border border-border-subtle p-10 lg:p-16 text-center shadow-sm dark:border-neutral-800">
          <h2 className="text-h2 font-bold mb-4 text-text-primary">{title}</h2>
          {description && (
            <p className="text-lg text-text-secondary leading-relaxed max-w-xl mx-auto mb-8">
              {description}
            </p>
          )}
          {email && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <MailIcon className="h-5 w-5 text-brand-600 dark:text-brand-400" />
              <a
                href={`mailto:${email}`}
                className="text-lg font-medium text-brand-600 dark:text-brand-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 rounded p-1"
              >
                {email}
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

MailCTA.displayName = "MailCTA";
