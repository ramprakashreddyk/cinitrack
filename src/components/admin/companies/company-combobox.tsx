"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Search, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCompanySearch } from "@/hooks/useCompanySearch";
import type { CompanyRecord } from "@/services/client/company.client";
import type { CompanyType } from "@/types";
import { cn } from "@/lib/utils";

interface CompanyComboboxProps {
  value?: string;
  selectedLabel?: string;
  companyType?: CompanyType;
  onSelect: (company: CompanyRecord) => void;
  placeholder?: string;
}

export function CompanyCombobox({
  value,
  selectedLabel,
  companyType,
  onSelect,
  placeholder = "Select company...",
}: CompanyComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const { query, setQuery, results, loading, loadingMore, hasMore, loadMore } =
    useCompanySearch(companyType, open);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const sentinelRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  React.useEffect(() => {
    if (!open || !hasMore) return;
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore();
      },
      { root: node.closest(".overflow-y-auto"), threshold: 0.1 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [open, hasMore, loadMore, results.length]);

  return (
    <div ref={containerRef} className="relative w-full">
      <Button
        type="button"
        variant="outline"
        role="combobox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full justify-between font-normal"
      >
        <span className="truncate">{selectedLabel || placeholder}</span>
        <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
      </Button>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-1.5 w-full rounded-xl border border-border bg-popover p-2 text-popover-foreground shadow-lg">
          <div className="relative mb-2">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search company..."
              className="h-8 pl-8 text-xs"
              autoFocus
            />
          </div>

          <div className="max-h-52 overflow-y-auto space-y-0.5">
            {loading ? (
              <div className="flex items-center justify-center py-4 text-xs text-muted-foreground gap-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Searching...
              </div>
            ) : results.length === 0 ? (
              <p className="py-4 text-center text-xs text-muted-foreground">
                No matching companies found.
              </p>
            ) : (
              results.map((company) => {
                const isSelected = value === company._id;
                const countryCode =
                  typeof company.countryId === "object" && company.countryId
                    ? company.countryId.code
                    : "";
                return (
                  <button
                    key={company._id}
                    type="button"
                    onClick={() => {
                      onSelect(company);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-primary/10 hover:text-primary",
                      isSelected && "bg-primary/10 text-primary font-medium"
                    )}
                  >
                    <span className="truncate">
                      {company.name}
                      {countryCode ? ` (${countryCode})` : ""}
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                  </button>
                );
              })
            )}
            {!loading && results.length > 0 && hasMore && (
              <div
                ref={sentinelRef}
                className="flex items-center justify-center py-2 text-xs text-muted-foreground"
              >
                {loadingMore && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
