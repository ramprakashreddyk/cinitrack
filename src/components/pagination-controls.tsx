import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

function buildPageHref(
  basePath: string,
  searchParams: Record<string, string | undefined>,
  pageParamName: string,
  targetPage: number
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (value != null && value !== "" && key !== pageParamName) {
      params.set(key, value);
    }
  }
  if (targetPage > 1) {
    params.set(pageParamName, String(targetPage));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

function getPageNumbers(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: (number | "ellipsis")[] = [1];
  if (current > 3) pages.push("ellipsis");
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  if (current < total - 2) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

export function PaginationControls({
  basePath,
  page,
  totalPages,
  total,
  limit,
  pageParamName = "page",
  searchParams = {},
}: {
  basePath: string;
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  pageParamName?: string;
  searchParams?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  const startItem = (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);
  const pages = getPageNumbers(page, totalPages);

  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-4 sm:flex-row">
      <p className="text-xs text-neutral-500">
        Showing <span className="font-medium text-neutral-700">{startItem}</span>–
        <span className="font-medium text-neutral-700">{endItem}</span> of{" "}
        <span className="font-medium text-neutral-700">{total}</span>
      </p>
      <nav aria-label="Pagination" className="flex items-center gap-1">
        {page > 1 ? (
          <Button asChild variant="outline" size="sm" className="h-8 rounded-full px-2.5">
            <Link
              href={buildPageHref(basePath, searchParams, pageParamName, page - 1)}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled className="h-8 rounded-full px-2.5">
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}

        {/* Mobile compact indicator */}
        <span className="px-2.5 text-xs font-medium text-neutral-600 sm:hidden">
          Page {page} of {totalPages}
        </span>

        {/* Desktop numbered pages */}
        <div className="hidden items-center gap-1 sm:flex">
          {pages.map((entry, idx) =>
            entry === "ellipsis" ? (
              <span key={`ellipsis-${idx}`} className="px-1.5 text-xs text-neutral-400">
                …
              </span>
            ) : entry === page ? (
              <Button
                key={entry}
                size="sm"
                className="h-8 min-w-8 rounded-full bg-indigo-600 px-2.5 text-xs text-white hover:bg-indigo-600"
              >
                {entry}
              </Button>
            ) : (
              <Button
                key={entry}
                asChild
                variant="ghost"
                size="sm"
                className="h-8 min-w-8 rounded-full px-2.5 text-xs text-neutral-300 hover:bg-white/10 hover:text-white"
              >
                <Link href={buildPageHref(basePath, searchParams, pageParamName, entry)}>
                  {entry}
                </Link>
              </Button>
            )
          )}
        </div>

        {page < totalPages ? (
          <Button asChild variant="outline" size="sm" className="h-8 rounded-full px-2.5">
            <Link
              href={buildPageHref(basePath, searchParams, pageParamName, page + 1)}
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </Link>
          </Button>
        ) : (
          <Button variant="outline" size="sm" disabled className="h-8 rounded-full px-2.5">
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </nav>
    </div>
  );
}
