"use client";

import * as React from "react";
import { Button } from "@/components/ui/Button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface EnquiriesPaginationProps {
  currentPage: number;
  totalPages: number;
  currentTotal: number;
  pageSize: number;
  onPrev: () => void;
  onNext: () => void;
}

export function EnquiriesPagination({
  currentPage,
  totalPages,
  currentTotal,
  pageSize,
  onPrev,
  onNext,
}: EnquiriesPaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="border-t border-border-subtle dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-800/30 px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-4">
      <span className="text-xs text-text-secondary">
        Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, currentTotal)} of {currentTotal}
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onPrev}
          disabled={currentPage === 1}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-xs text-text-primary px-2">
          Page {currentPage} of {totalPages}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={onNext}
          disabled={currentPage >= totalPages}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
