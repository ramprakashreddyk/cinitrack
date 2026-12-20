"use client";

import Link from "next/link";
import {
  Plus,
  Globe,
  ArrowRight,
  Pencil,
  Film,
  RefreshCw,
} from "lucide-react";
import {
  useAdminDashboard,
  type RecentMovieFilter,
} from "@/hooks/useAdminDashboard";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { RecentMovieItem } from "@/services/client/analytics.client";

function formatEnumLabel(val: string): string {
  return val
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function formatUtcTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const datePart = d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
  const timePart = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
  return `${datePart} · ${timePart} UTC`;
}

function getMovieIndustry(movie: RecentMovieItem): string {
  if (movie.filmIndustryId && typeof movie.filmIndustryId === "object") {
    return movie.filmIndustryId.name;
  }
  if (movie.originCountryId && typeof movie.originCountryId === "object") {
    return movie.originCountryId.name;
  }
  return "Global Cinema";
}

function getCountryCode(movie: RecentMovieItem): string {
  if (movie.originCountryId && typeof movie.originCountryId === "object") {
    return movie.originCountryId.code;
  }
  return "GL";
}

export function AdminDashboard() {
  const {
    metrics,
    filteredRecentMovies,
    isLoading,
    error,
    movieFilter,
    setMovieFilter,
    reload,
  } = useAdminDashboard();

  const totalMovies = metrics?.movies.total ?? 0;
  const published = metrics?.movies.published ?? 0;
  const draft = metrics?.movies.draft ?? 0;
  const archived = metrics?.movies.archived ?? 0;

  const pctPublished = totalMovies > 0 ? (published / totalMovies) * 100 : 0;
  const pctDraft = totalMovies > 0 ? (draft / totalMovies) * 100 : 0;
  const pctArchived = totalMovies > 0 ? (archived / totalMovies) * 100 : 0;

  const filterButtons: { key: RecentMovieFilter; label: string }[] = [
    { key: "ALL", label: `All (${metrics?.recentMovies.length ?? 0})` },
    { key: "PUBLISHED", label: "Published" },
    { key: "DRAFT", label: "Draft" },
    { key: "NOW_SHOWING", label: "Now Showing" },
  ];

  return (
    <div className="space-y-6 pb-24">
      {/* Header Strip */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className={cn(TYPOGRAPHY.h2, "text-foreground")}>
            Catalog Overview
          </h1>
          <p className={cn(TYPOGRAPHY.bodySm, "mt-1 text-muted-foreground")}>
            Manual curation across global film industries ·{" "}
            <span className={TYPOGRAPHY.code}>{ROUTES.ADMIN.DASHBOARD}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={cn(
              TYPOGRAPHY.meta,
              "rounded-full border border-border bg-card px-3 py-1.5 font-mono text-muted-foreground"
            )}
          >
            V1 MANUAL MODE
          </span>
          <Button asChild className="rounded-full">
            <Link href={ROUTES.ADMIN.MOVIE_NEW}>
              <Plus className="mr-1.5 h-4 w-4" />
              Add Movie
            </Link>
          </Button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription className="flex items-center justify-between gap-4">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={reload}>
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Top Bento Row: 5 / 4 / 3 */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Module 1: Dark Hero Catalog Card (5 cols) */}
        <article className="flex flex-col justify-between gap-6 rounded-2xl bg-foreground p-6 text-background shadow-sm lg:col-span-5">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-4 w-40 bg-background/15" />
              <Skeleton className="h-10 w-28 bg-background/15" />
              <Skeleton className="h-2 w-full bg-background/15" />
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span
                    className={cn(
                      TYPOGRAPHY.meta,
                      "block text-background/75"
                    )}
                  >
                    Total Cataloged Movies
                  </span>
                  <div className="mt-1.5 flex items-center gap-3">
                    <span
                      className={cn(
                        TYPOGRAPHY.hero,
                        "tabular-nums text-background"
                      )}
                    >
                      {totalMovies.toLocaleString()}
                    </span>
                    <Badge
                      variant="outline"
                      className={cn(
                        TYPOGRAPHY.meta,
                        "rounded-full border-background/20 bg-background/10 font-mono text-background"
                      )}
                    >
                      {metrics?.directory.totalPeople ?? 0} talent
                    </Badge>
                  </div>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-background/15 text-background">
                  <Globe className="h-5 w-5" />
                </span>
              </div>

              <div className="space-y-3">
                <div
                  className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-background/15"
                  role="img"
                  aria-label="Publication status split"
                >
                  <div
                    className="h-full bg-emerald-400"
                    style={{ width: `${pctPublished}%` }}
                  />
                  <div
                    className="h-full bg-amber-400"
                    style={{ width: `${pctDraft}%` }}
                  />
                  <div
                    className="h-full bg-background/40"
                    style={{ width: `${pctArchived}%` }}
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <div>
                    <span
                      className={cn(
                        TYPOGRAPHY.bodyXs,
                        "block text-background/70"
                      )}
                    >
                      Published
                    </span>
                    <span
                      className={cn(
                        TYPOGRAPHY.label,
                        "font-mono tabular-nums text-background"
                      )}
                    >
                      {published.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span
                      className={cn(
                        TYPOGRAPHY.bodyXs,
                        "block text-background/70"
                      )}
                    >
                      Draft
                    </span>
                    <span
                      className={cn(
                        TYPOGRAPHY.label,
                        "font-mono tabular-nums text-background"
                      )}
                    >
                      {draft.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span
                      className={cn(
                        TYPOGRAPHY.bodyXs,
                        "block text-background/70"
                      )}
                    >
                      Archived
                    </span>
                    <span
                      className={cn(
                        TYPOGRAPHY.label,
                        "font-mono tabular-nums text-background"
                      )}
                    >
                      {archived.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </article>

        {/* Module 2: Release Pipeline (4 cols) */}
        <article className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm lg:col-span-4">
          <header>
            <h2 className={cn(TYPOGRAPHY.h4, "text-foreground")}>
              Release Pipeline
            </h2>
            <p className={cn(TYPOGRAPHY.bodyXs, "text-muted-foreground")}>
              Global fallback release statuses
            </p>
          </header>

          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  <span className={cn(TYPOGRAPHY.meta, "text-foreground")}>
                    Now Showing
                  </span>
                </div>
                <span
                  className={cn(
                    TYPOGRAPHY.h3,
                    "tabular-nums text-foreground"
                  )}
                >
                  {metrics?.movies.byReleaseStatus.nowShowing ?? 0}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span className={cn(TYPOGRAPHY.meta, "text-foreground")}>
                    Upcoming
                  </span>
                </div>
                <span
                  className={cn(
                    TYPOGRAPHY.h3,
                    "tabular-nums text-foreground"
                  )}
                >
                  {metrics?.movies.byReleaseStatus.upcoming ?? 0}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3.5 py-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-muted-foreground" />
                  <span className={cn(TYPOGRAPHY.meta, "text-foreground")}>
                    Released
                  </span>
                </div>
                <span
                  className={cn(
                    TYPOGRAPHY.h3,
                    "tabular-nums text-foreground"
                  )}
                >
                  {metrics?.movies.byReleaseStatus.released ?? 0}
                </span>
              </div>
            </div>
          )}
        </article>

        {/* Module 3: Community & Directory (3 cols) */}
        <article className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm lg:col-span-3">
          <header className="flex items-center justify-between">
            <h2 className={cn(TYPOGRAPHY.h4, "text-foreground")}>
              Community
            </h2>
            <Badge
              variant="secondary"
              className={cn(TYPOGRAPHY.meta, "rounded-full font-mono tabular-nums")}
            >
              {metrics?.users.activeAll ?? 0} active
            </Badge>
          </header>

          {isLoading ? (
            <div className="grid grid-cols-2 gap-2.5">
              <Skeleton className="h-16 rounded-xl" />
              <Skeleton className="h-16 rounded-xl" />
              <Skeleton className="h-16 rounded-xl" />
              <Skeleton className="h-16 rounded-xl" />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-muted/50 p-3">
                <span
                  className={cn(
                    TYPOGRAPHY.bodyXs,
                    "block text-muted-foreground"
                  )}
                >
                  Users
                </span>
                <span
                  className={cn(
                    TYPOGRAPHY.h3,
                    "tabular-nums text-foreground"
                  )}
                >
                  {metrics?.users.totalRegistered ?? 0}
                </span>
              </div>
              <div className="rounded-xl bg-muted/50 p-3">
                <span
                  className={cn(
                    TYPOGRAPHY.bodyXs,
                    "block text-muted-foreground"
                  )}
                >
                  Active Users
                </span>
                <span
                  className={cn(
                    TYPOGRAPHY.h3,
                    "tabular-nums text-foreground"
                  )}
                >
                  {metrics?.users.activeRegistered ?? 0}
                </span>
              </div>
              <div className="rounded-xl bg-muted/50 p-3">
                <span
                  className={cn(
                    TYPOGRAPHY.bodyXs,
                    "block text-muted-foreground"
                  )}
                >
                  Banners
                </span>
                <span
                  className={cn(
                    TYPOGRAPHY.h3,
                    "tabular-nums text-foreground"
                  )}
                >
                  {metrics?.directory.activeBanners ?? 0}
                </span>
              </div>
              <div className="rounded-xl bg-muted/50 p-3">
                <span
                  className={cn(
                    TYPOGRAPHY.bodyXs,
                    "block text-muted-foreground"
                  )}
                >
                  Companies
                </span>
                <span
                  className={cn(
                    TYPOGRAPHY.h3,
                    "tabular-nums text-foreground"
                  )}
                >
                  {metrics?.directory.totalCompanies ?? 0}
                </span>
              </div>
            </div>
          )}

          <footer className="border-t border-border pt-3">
            <Link
              href={ROUTES.ADMIN.BANNERS}
              className={cn(
                TYPOGRAPHY.meta,
                "flex w-full items-center justify-between rounded-lg bg-muted/50 px-3 py-2 text-primary transition-colors hover:bg-muted"
              )}
            >
              <span>Manage Hero Banners</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </footer>
        </article>
      </div>

      {/* Bottom Bento Row: Recently Added Movies (8 cols) + Recent Activity (4 cols) */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Recently Added Movies */}
        <section className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm lg:col-span-8">
          <div className="flex flex-col justify-between gap-3 border-b border-border p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className={cn(TYPOGRAPHY.h3, "text-foreground")}>
                Recently Added Movies
              </h2>
              <p className={cn(TYPOGRAPHY.bodyXs, "text-muted-foreground")}>
                Latest curated entries and publication states
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {filterButtons.map((btn) => {
                const active = movieFilter === btn.key;
                return (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => setMovieFilter(btn.key)}
                    className={cn(
                      "cursor-pointer rounded-full px-3 py-1.5 transition-colors",
                      TYPOGRAPHY.meta,
                      active
                        ? "bg-foreground text-background"
                        : "bg-secondary text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="border-b border-border bg-muted/40 text-muted-foreground">
                <tr>
                  <th className={cn(TYPOGRAPHY.meta, "px-5 py-3")}>Movie</th>
                  <th className={cn(TYPOGRAPHY.meta, "px-4 py-3")}>Industry</th>
                  <th className={cn(TYPOGRAPHY.meta, "px-4 py-3")}>Release</th>
                  <th className={cn(TYPOGRAPHY.meta, "px-4 py-3")}>Status</th>
                  <th className={cn(TYPOGRAPHY.meta, "px-5 py-3 text-right")}>
                    Edit
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {isLoading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <tr key={i}>
                      <td className="px-5 py-3">
                        <Skeleton className="h-12 w-40" />
                      </td>
                      <td className="px-4 py-3">
                        <Skeleton className="h-4 w-24" />
                      </td>
                      <td className="px-4 py-3">
                        <Skeleton className="h-4 w-24" />
                      </td>
                      <td className="px-4 py-3">
                        <Skeleton className="h-6 w-20 rounded-full" />
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Skeleton className="ml-auto h-8 w-8 rounded-full" />
                      </td>
                    </tr>
                  ))
                ) : filteredRecentMovies.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-12 text-center">
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <Film className="h-7 w-7 opacity-50" />
                        <p className={TYPOGRAPHY.bodySm}>
                          No movies found for this filter.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredRecentMovies.map((movie) => (
                    <tr
                      key={movie._id}
                      className="transition-colors hover:bg-muted/40"
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-primary/25 bg-primary/15 font-display text-xs font-bold text-primary">
                            {movie.title.slice(0, 2).toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={cn(
                                TYPOGRAPHY.label,
                                "inline-block max-w-full truncate rounded bg-primary/10 px-2 py-0.5 text-foreground"
                              )}
                            >
                              {movie.title}
                            </p>
                            <p
                              className={cn(
                                TYPOGRAPHY.bodyXs,
                                "truncate text-muted-foreground"
                              )}
                            >
                              {movie.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <p className={cn(TYPOGRAPHY.bodySm, "text-foreground")}>
                          {getMovieIndustry(movie)}
                        </p>
                        {movie.runtime && (
                          <p
                            className={cn(
                              TYPOGRAPHY.bodyXs,
                              "text-muted-foreground"
                            )}
                          >
                            {movie.runtime} min
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            TYPOGRAPHY.meta,
                            "rounded bg-muted px-2 py-0.5 font-mono text-foreground"
                          )}
                        >
                          {getCountryCode(movie)} ·{" "}
                          {formatEnumLabel(movie.globalReleaseStatus)}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <Badge
                          variant="outline"
                          className={cn(
                            "rounded-full border-transparent px-2.5 py-0.5",
                            movie.publicationStatus === "PUBLISHED"
                              ? "bg-primary/15 text-primary"
                              : movie.publicationStatus === "DRAFT"
                                ? "bg-amber-500/15 text-amber-800 dark:text-amber-300"
                                : "bg-muted text-muted-foreground"
                          )}
                        >
                          {formatEnumLabel(movie.publicationStatus)}
                        </Badge>
                      </td>

                      <td className="px-5 py-3 text-right">
                        <Button
                          asChild
                          variant="ghost"
                          size="icon"
                          className="rounded-full"
                          aria-label={`Edit ${movie.title}`}
                        >
                          <Link href={ROUTES.ADMIN.MOVIE_EDIT(movie._id)}>
                            <Pencil className="h-4 w-4" />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-border bg-muted/40 px-5 py-3">
            <span
              className={cn(
                TYPOGRAPHY.meta,
                "font-mono tabular-nums text-muted-foreground"
              )}
            >
              Showing {filteredRecentMovies.length} of {totalMovies} titles
            </span>
            <Link
              href={ROUTES.ADMIN.MOVIES}
              className={cn(
                TYPOGRAPHY.meta,
                "text-primary hover:underline"
              )}
            >
              Open Full Movie Inventory
            </Link>
          </div>
        </section>

        {/* Recent Activity & Audit Trail */}
        <aside className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm lg:col-span-4">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className={cn(TYPOGRAPHY.h3, "text-foreground")}>
                  Recent Activity
                </h2>
                <p className={cn(TYPOGRAPHY.bodyXs, "text-muted-foreground")}>
                  Admin actions &amp; immutable audit log
                </p>
              </div>
              <span
                className={cn(
                  TYPOGRAPHY.meta,
                  "rounded-full bg-secondary px-2.5 py-0.5 font-mono text-secondary-foreground"
                )}
              >
                LIVE
              </span>
            </div>

            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : (metrics?.recentAuditLogs.length ?? 0) === 0 ? (
              <p className={cn(TYPOGRAPHY.bodySm, "py-6 text-muted-foreground")}>
                No audit log events recorded yet.
              </p>
            ) : (
              <ol className="divide-y divide-border">
                {metrics?.recentAuditLogs.map((log) => {
                  const actorName =
                    log.adminId && typeof log.adminId === "object"
                      ? log.adminId.name
                      : "Admin";
                  const actorRole =
                    log.adminId && typeof log.adminId === "object"
                      ? log.adminId.role
                      : "ADMIN";

                  return (
                    <li
                      key={log._id}
                      className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                      <div className="min-w-0 flex-1">
                        <p className={cn(TYPOGRAPHY.bodySm, "text-foreground")}>
                          <span className="font-semibold">{actorName}</span>{" "}
                          performed{" "}
                          <span className="font-medium text-primary">
                            {formatEnumLabel(log.action)}
                          </span>{" "}
                          on {formatEnumLabel(log.entityType)}
                        </p>
                        <span
                          className={cn(
                            TYPOGRAPHY.meta,
                            "font-mono tabular-nums text-muted-foreground"
                          )}
                        >
                          {formatUtcTimestamp(log.timestamp)} · {actorRole}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          <div className="flex items-center justify-between border-t border-border pt-3">
            <span className={cn(TYPOGRAPHY.bodyXs, "text-muted-foreground")}>
              Immutable Super Admin log
            </span>
            <Link
              href={ROUTES.ADMIN.AUDIT_LOGS}
              className={cn(TYPOGRAPHY.meta, "text-primary hover:underline")}
            >
              View Audit Trail
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
