"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { ArrowRightIcon } from "@/components/ui/icons";

/**
 * ProcessStep - single numbered process step
 */
export interface ProcessStepProps {
  number: string;
  title: string;
  description: string;
  icon?: React.ReactNode;
  className?: string;
}

export function ProcessStep({
  number,
  title,
  description,
  icon,
  className,
}: ProcessStepProps) {
  return (
    <div className={cn("flex flex-col items-center gap-4 text-center group", className)}>
      <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-white font-semibold shadow-lg shadow-brand transition-all duration-300 group-hover:scale-110 group-hover:shadow-brand">
        {number}
      </div>
      {icon && (
        <div className="w-10 h-10 rounded-lg bg-brand-50 dark:bg-brand-950/10 flex items-center justify-center text-brand-600 dark:text-brand-400 shadow-sm group-hover:bg-brand-600 group-hover:text-white transition-all duration-300">
          {icon}
        </div>
      )}
      <h4 className="text-base font-semibold text-text-primary group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">{title}</h4>
      <p className="text-sm text-text-secondary leading-relaxed max-w-xs">{description}</p>
    </div>
  );
}

ProcessStep.displayName = "ProcessStep";

/**
 * ProcessSteps - responsive layout of numbered process steps.
 * `orientation="grid"` renders the default responsive grid.
 * `orientation="vertical"` renders a connected vertical timeline.
 */
export interface ProcessStepsProps {
  steps: ProcessStepProps[];
  className?: string;
  cols?: { base?: number; sm?: number; lg?: number };
  orientation?: "grid" | "vertical" | "horizontal";
}

export function ProcessSteps({
  steps,
  className,
  cols = { base: 1, sm: 2, lg: 3 },
  orientation = "grid",
}: ProcessStepsProps) {
  if (orientation === "horizontal") {
    return (
      <div className={cn("flex flex-col lg:flex-row lg:items-stretch gap-3 lg:gap-2", className)}>
        {steps.map((step, index) => (
          <React.Fragment key={step.number}>
            <div className="group relative flex flex-1 flex-col items-center rounded-2xl border border-border-subtle bg-surface p-5 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg dark:border-neutral-800 dark:hover:border-brand-800">
              <div className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-accent-500 to-accent-600 text-sm font-semibold text-white shadow-accent ring-4 ring-surface transition-transform duration-300 group-hover:scale-110">
                {step.number}
              </div>
              {step.icon && (
                <span className="mt-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 transition-all duration-300 group-hover:bg-brand-600 group-hover:text-white group-hover:ring-brand-600 dark:bg-brand-950/40 dark:text-brand-400 dark:ring-brand-900/50">
                  {step.icon}
                </span>
              )}
              <h4 className="mt-3 text-base font-semibold text-text-primary transition-colors group-hover:text-brand-600 dark:group-hover:text-brand-400">
                {step.title}
              </h4>
              <p className="mt-1 text-sm text-text-secondary leading-relaxed">{step.description}</p>
            </div>

            {index < steps.length - 1 && (
              <div className="flex items-center justify-center lg:px-1" aria-hidden="true">
                <ArrowRightIcon className="h-5 w-5 rotate-90 text-brand-400 dark:text-brand-500 lg:rotate-0" />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    );
  }

  if (orientation === "vertical") {
    return (
      <ol className={cn("relative mx-auto flex max-w-3xl flex-col", className)}>
        {steps.map((step, index) => (
          <li key={step.number} className="group relative flex gap-5 pb-8 last:pb-0">
            {/* Connector line */}
            {index < steps.length - 1 && (
              <span
                className="absolute left-5 top-10 bottom-0 w-px bg-gradient-to-b from-accent-200 via-border-subtle to-transparent dark:from-accent-800 dark:via-neutral-800"
                aria-hidden="true"
              />
            )}

            {/* Number badge */}
            <div className="relative z-10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-accent-500 to-accent-600 text-sm font-semibold text-white shadow-accent ring-4 ring-surface transition-transform duration-300 group-hover:scale-110">
              {step.number}
            </div>

            {/* Content card */}
            <div className="flex-1 rounded-2xl border border-border-subtle bg-surface p-5 shadow-sm transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-brand-200 group-hover:shadow-lg dark:border-neutral-800 dark:group-hover:border-brand-800">
              <div className="flex items-start gap-3">
                {step.icon && (
                  <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 transition-all duration-300 group-hover:bg-brand-600 group-hover:text-white group-hover:ring-brand-600 dark:bg-brand-950/40 dark:text-brand-400 dark:ring-brand-900/50">
                    {step.icon}
                  </span>
                )}
                <div className="min-w-0">
                  <h4 className="text-base sm:text-lg font-semibold text-text-primary transition-colors group-hover:text-brand-600 dark:group-hover:text-brand-400">
                    {step.title}
                  </h4>
                  <p className="mt-1 text-sm text-text-secondary leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10 items-start",
        className
      )}
    >
      {steps.map((step) => (
        <ProcessStep key={step.number} {...step} />
      ))}
    </div>
  );
}

ProcessSteps.displayName = "ProcessSteps";