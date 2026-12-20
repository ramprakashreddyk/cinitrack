"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Film,
  RefreshCw,
  Eye,
  Pencil,
  TrendingUp,
} from "lucide-react";
import {
  useMoviesInventory,
  type MovieStatusFilter,
} from "@/hooks/useMoviesInventory";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import {
  BOX_OFFICE_VERDICT_OPTIONS,
  getVerdictStyle,
} from "@/lib/box-office-verdict";
import {
  CURRENCY_OPTIONS,
  formatCompactCurrency,
  formatCompactInput,
  parseCompactAmount,
} from "@/lib/currency-input";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { toast } from "@/components/ui/toaster";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { movieClient, type MovieRecord } from "@/services/client/movie.client";
import type { BoxOfficeVerdict, PublicationStatus } from "@/types";

const STATUS_BADGE_MAP: Record<
  PublicationStatus,
  { label: string; className: string }
> = {
  PUBLISHED: {
    label: "Published",
    className:
      "border-transparent bg-primary/15 text-primary dark:bg-primary/20 dark:text-primary",
  },
  DRAFT: {
    label: "Draft",
    className:
      "border-transparent bg-amber-500/15 text-amber-800 dark:text-amber-300",
  },
  ARCHIVED: {
    label: "Archived",
    className: "border-border bg-muted text-muted-foreground",
  },
};

function formatReleaseSummary(movie: MovieRecord): string {
  const countryCode =
    typeof movie.originCountryId === "object"
      ? movie.originCountryId.code
      : "GL";
  const statusLabel = movie.globalReleaseStatus
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  return `${countryCode} (${statusLabel})`;
}

function getReleaseYear(iso: string | undefined): string {
  if (!iso) return "—";
  const year = new Date(iso).getUTCFullYear();
  return Number.isNaN(year) ? "—" : String(year);
}

export function MoviesInventory() {
  const {
    filteredMovies,
    pagination,
    setPage,
    counts,
    filmIndustries,
    isLoading,
    error,
    busyId,
    statusFilter,
    setStatusFilter,
    industryFilter,
    setIndustryFilter,
    search,
    setSearch,
    updateStatus,
    getIndustryName,
    reload,
  } = useMoviesInventory();

  const [boxOfficeTarget, setBoxOfficeTarget] = useState<MovieRecord | null>(
    null
  );
  const [boCurrency, setBoCurrency] = useState("USD");
  const [boGross, setBoGross] = useState("");
  const [boVerdict, setBoVerdict] = useState<BoxOfficeVerdict | "">("");
  const [boSaving, setBoSaving] = useState(false);

  function openBoxOfficeModal(movie: MovieRecord) {
    setBoxOfficeTarget(movie);
    setBoCurrency(movie.currency || "USD");
    setBoGross(formatCompactInput(movie.grossCollection, movie.currency));
    setBoVerdict(movie.boxOfficeVerdict ?? "");
  }

  async function saveBoxOffice(e: React.FormEvent) {
    e.preventDefault();
    if (!boxOfficeTarget) return;
    const parsedGross = parseCompactAmount(boGross);
    if (parsedGross !== null && Number.isNaN(parsedGross)) {
      toast.error("Enter a valid amount like 40Cr, 30L, 3K, or 120M");
      return;
    }
    setBoSaving(true);
    try {
      await movieClient.update(boxOfficeTarget._id, {
        currency: boCurrency.trim().toUpperCase() || "USD",
        grossCollection: parsedGross,
        boxOfficeVerdict: boVerdict || null,
      });
      toast.success(`Box office updated for "${boxOfficeTarget.title}"`);
      setBoxOfficeTarget(null);
      reload();
    } catch {
      toast.error("Failed to update box office details");
    } finally {
      setBoSaving(false);
    }
  }

  const filterPills: { key: MovieStatusFilter; label: string; count: number }[] = [
    { key: "ALL", label: "All", count: counts.ALL },
    { key: "PUBLISHED", label: "Published", count: counts.PUBLISHED },
    { key: "DRAFT", label: "Draft", count: counts.DRAFT },
    { key: "ARCHIVED", label: "Archived", count: counts.ARCHIVED },
  ];

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={cn(TYPOGRAPHY.h2, "text-foreground")}>
            Movies Inventory
          </h1>
          <p className={cn(TYPOGRAPHY.bodySm, "mt-1 text-muted-foreground")}>
            Publish, unpublish, archive, or restore manually curated titles ·{" "}
            <span className={TYPOGRAPHY.code}>{ROUTES.ADMIN.MOVIES}</span>
          </p>
        </div>
        <Button asChild className="rounded-full">
          <Link href={ROUTES.ADMIN.MOVIE_NEW}>
            <Plus className="mr-1.5 h-4 w-4" />
            Add Movie
          </Link>
        </Button>
      </div>

      {/* Main Inventory Card */}
      <div className="rounded-2xl border border-border bg-card shadow-sm">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {filterPills.map((pill) => {
              const active = statusFilter === pill.key;
              return (
                <button
                  key={pill.key}
                  type="button"
                  onClick={() => setStatusFilter(pill.key)}
                  className={cn(
                    "cursor-pointer rounded-full px-3.5 py-1.5 transition-colors",
                    TYPOGRAPHY.meta,
                    active
                      ? "bg-foreground text-background"
                      : "bg-secondary text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
                  )}
                >
                  {pill.label} ({pill.count})
                </button>
              );
            })}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Select value={industryFilter} onValueChange={setIndustryFilter}>
              <SelectTrigger className="w-full rounded-full sm:w-48">
                <SelectValue placeholder="All Industries" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Industries</SelectItem>
                {filmIndustries.map((ind) => (
                  <SelectItem key={ind._id} value={ind._id}>
                    {ind.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter inventory..."
                className="rounded-full pl-9"
              />
            </div>
          </div>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="p-4">
            <Alert variant="destructive">
              <AlertDescription className="flex items-center justify-between gap-4">
                <span>{error}</span>
                <Button variant="outline" size="sm" onClick={reload}>
                  <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                  Retry
                </Button>
              </AlertDescription>
            </Alert>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className={cn(TYPOGRAPHY.meta, "px-5 py-3")}>Title</th>
                <th className={cn(TYPOGRAPHY.meta, "px-4 py-3")}>
                  Industry
                </th>
                <th className={cn(TYPOGRAPHY.meta, "px-4 py-3")}>
                  Publication
                </th>
                <th className={cn(TYPOGRAPHY.meta, "px-4 py-3")}>
                  Releases
                </th>
                <th
                  className={cn(
                    TYPOGRAPHY.meta,
                    "px-5 py-3 text-right"
                  )}
                >
                  Quick Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-14 w-10 rounded-md" />
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-40" />
                          <Skeleton className="h-3 w-28" />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <Skeleton className="h-4 w-28" />
                    </td>
                    <td className="px-4 py-4">
                      <Skeleton className="h-6 w-20 rounded-full" />
                    </td>
                    <td className="px-4 py-4">
                      <Skeleton className="h-4 w-32" />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Skeleton className="h-8 w-16 rounded-full" />
                        <Skeleton className="h-8 w-20 rounded-full" />
                      </div>
                    </td>
                  </tr>
                ))
              ) : filteredMovies.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-14 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-2 text-muted-foreground">
                      <Film className="h-8 w-8 opacity-50" />
                      <p className={cn(TYPOGRAPHY.bodySm, "text-foreground")}>
                        No movies match the current filters
                      </p>
                      <p className={TYPOGRAPHY.bodyXs}>
                        Add a new title or clear your search and status filters.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredMovies.map((movie) => {
                  const badge = STATUS_BADGE_MAP[movie.publicationStatus];
                  const isBusy = busyId === movie._id;

                  return (
                    <tr
                      key={movie._id}
                      className="transition-colors hover:bg-muted/40"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3.5">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-primary/25 bg-primary/15 font-display text-xs font-bold text-primary">
                            {movie.title.slice(0, 2).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={cn(
                                TYPOGRAPHY.h4,
                                "inline-block max-w-full truncate rounded bg-primary/10 px-2 py-0.5 text-foreground"
                              )}
                            >
                              {movie.title}
                            </p>
                            <p
                              className={cn(
                                TYPOGRAPHY.meta,
                                "mt-0.5 truncate font-mono text-muted-foreground"
                              )}
                            >
                              {movie.slug} · {getReleaseYear(movie.primaryReleaseDate)} ·{" "}
                              {movie.runtime}m
                            </p>
                          </div>
                        </div>
                      </td>

                      <td
                        className={cn(
                          TYPOGRAPHY.bodySm,
                          "px-4 py-3.5 text-foreground"
                        )}
                      >
                        {getIndustryName(movie)}
                      </td>

                      <td className="px-4 py-3.5">
                        <Badge
                          variant="outline"
                          className={cn("rounded-full px-3 py-0.5", badge.className)}
                        >
                          {badge.label}
                        </Badge>
                      </td>

                      <td
                        className={cn(
                          TYPOGRAPHY.meta,
                          "px-4 py-3.5 font-mono text-muted-foreground"
                        )}
                      >
                        <div className="flex flex-col gap-1">
                          <span>{formatReleaseSummary(movie)}</span>
                          {(() => {
                            const v = getVerdictStyle(movie.boxOfficeVerdict);
                            return v ? (
                              <Badge
                                variant="outline"
                                className={cn(
                                  "w-fit rounded-full px-2 py-0 text-[10px]",
                                  v.badgeClass
                                )}
                              >
                                {v.label}
                              </Badge>
                            ) : null;
                          })()}
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="rounded-full"
                            onClick={() => openBoxOfficeModal(movie)}
                          >
                            <TrendingUp className="mr-1 h-3.5 w-3.5 text-primary" />
                            Box Office
                          </Button>
                          {movie.publicationStatus === "DRAFT" && (
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="rounded-full"
                            >
                              <Link href={ROUTES.ADMIN.MOVIE_PREVIEW(movie._id)}>
                                <Eye className="mr-1 h-3.5 w-3.5" />
                                Preview
                              </Link>
                            </Button>
                          )}

                          <Button
                            asChild
                            variant="outline"
                            size="sm"
                            className="rounded-full"
                          >
                            <Link href={ROUTES.ADMIN.MOVIE_EDIT(movie._id)}>
                              <Pencil className="mr-1 h-3.5 w-3.5" />
                              Edit
                            </Link>
                          </Button>

                          {movie.publicationStatus === "DRAFT" && (
                            <Button
                              size="sm"
                              className="rounded-full"
                              disabled={isBusy}
                              onClick={() => updateStatus(movie._id, "PUBLISHED")}
                            >
                              Publish
                            </Button>
                          )}

                          {movie.publicationStatus === "PUBLISHED" && (
                            <>
                              <Button
                                variant="secondary"
                                size="sm"
                                className="rounded-full"
                                disabled={isBusy}
                                onClick={() => updateStatus(movie._id, "DRAFT")}
                              >
                                Unpublish
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="rounded-full border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive"
                                disabled={isBusy}
                                onClick={() => updateStatus(movie._id, "ARCHIVED")}
                              >
                                Archive
                              </Button>
                            </>
                          )}

                          {movie.publicationStatus === "ARCHIVED" && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="rounded-full border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary"
                              disabled={isBusy}
                              onClick={() => updateStatus(movie._id, "DRAFT")}
                            >
                              Restore
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {!isLoading && filteredMovies.length > 0 && (
          <div className="border-t border-border p-4">
            <PaginationBar pagination={pagination} onPageChange={setPage} />
          </div>
        )}
      </div>

      {/* Quick Box Office Collection & Verdict Modal */}
      <Dialog
        open={Boolean(boxOfficeTarget)}
        onOpenChange={(open) => {
          if (!open) setBoxOfficeTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Box Office</DialogTitle>
            <DialogDescription>
              {boxOfficeTarget?.title} — Set worldwide gross collection and
              theatrical verdict.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={saveBoxOffice}>
            <DialogBody className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label>Currency</Label>
                  <Select value={boCurrency} onValueChange={setBoCurrency}>
                    <SelectTrigger>
                      <SelectValue placeholder="Currency" />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRENCY_OPTIONS.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label htmlFor="bo-gross">Gross Collection</Label>
                  <Input
                    id="bo-gross"
                    type="text"
                    value={boGross}
                    onChange={(e) => setBoGross(e.target.value)}
                    placeholder="e.g. 40Cr, 30L, 3K"
                  />
                  {boGross.trim() && (() => {
                    const parsed = parseCompactAmount(boGross);
                    if (parsed === null) return null;
                    if (Number.isNaN(parsed)) {
                      return (
                        <p className="text-[11px] text-destructive">
                          Use numbers or Cr / L / K / M / B
                        </p>
                      );
                    }
                    return (
                      <p className="font-mono text-[11px] text-primary">
                        = {formatCompactCurrency(parsed, boCurrency)} (
                        {parsed.toLocaleString("en-IN")})
                      </p>
                    );
                  })()}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Box Office Verdict</Label>
                <Select
                  value={boVerdict || "NONE"}
                  onValueChange={(val) =>
                    setBoVerdict(
                      val === "NONE" ? "" : (val as BoxOfficeVerdict)
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select verdict" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NONE">Not Set</SelectItem>
                    {BOX_OFFICE_VERDICT_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setBoxOfficeTarget(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={boSaving}>
                {boSaving ? "Saving..." : "Save Box Office"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
