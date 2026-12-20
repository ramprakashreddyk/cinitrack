"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { PaginationMeta } from "@/types";

interface PaginationBarProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  className?: string;
}

export function PaginationBar({
  pagination,
  onPageChange,
  className,
}: PaginationBarProps) {
  if (pagination.totalPages <= 1) return null;

  return (
    <div
      className={cn(
        "flex items-center justify-center gap-2 pt-2",
        className
      )}
    >
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="rounded-full"
        disabled={!pagination.hasPrevPage}
        onClick={() => onPageChange(pagination.page - 1)}
      >
        <ChevronLeft className="mr-1 h-4 w-4" />
        Prev
      </Button>

      <span
        className={cn(
          TYPOGRAPHY.meta,
          "px-3 font-mono text-muted-foreground"
        )}
      >
        Page {pagination.page} of {pagination.totalPages}
        <span className="hidden sm:inline"> · {pagination.total} total</span>
      </span>

      <Button
        type="button"
        variant="outline"
        size="sm"
        className="rounded-full"
        disabled={!pagination.hasNextPage}
        onClick={() => onPageChange(pagination.page + 1)}
      >
        Next
        <ChevronRight className="ml-1 h-4 w-4" />
      </Button>
    </div>
  );
}
