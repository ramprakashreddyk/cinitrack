"use client";

import Link from "next/link";
import { ShieldCheck, RefreshCw } from "lucide-react";
import {
  useAuditLogs,
  type AuditCategoryFilter,
} from "@/hooks/useAuditLogs";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { AuditLogRecord } from "@/services/client/user-admin.client";

function formatUtcTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const datePart = d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const timePart = d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "UTC",
  });
  return `${datePart} · ${timePart} UTC`;
}

function formatDiffSummary(details: AuditLogRecord["details"]): string {
  if (!details || Object.keys(details).length === 0) return "—";
  if (
    typeof details.fromRole === "string" &&
    typeof details.toRole === "string"
  ) {
    return `role: "${details.fromRole}" → "${details.toRole}"`;
  }
  if (
    typeof details.fromStatus === "string" &&
    typeof details.toStatus === "string"
  ) {
    return `status: "${details.fromStatus}" → "${details.toStatus}"`;
  }
  return Object.entries(details)
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
    .join(" · ");
}

function getActionBadgeClass(action: AuditLogRecord["action"]): string {
  if (action === "PUBLISH" || action === "RESTORE" || action === "CREATE") {
    return "border-transparent bg-primary/15 text-primary";
  }
  if (action === "DELETE" || action === "ARCHIVE" || action === "MODERATE") {
    return "border-transparent bg-destructive/15 text-destructive";
  }
  if (action === "ROLE_CHANGE" || action === "STATUS_CHANGE") {
    return "border-transparent bg-amber-500/15 text-amber-800 dark:text-amber-300";
  }
  return "border-border bg-secondary text-foreground";
}

export function AuditLogsView() {
  const {
    filteredLogs,
    stats,
    isLoading,
    error,
    category,
    setCategory,
    reload,
  } = useAuditLogs();

  const filterButtons: { key: AuditCategoryFilter; label: string }[] = [
    { key: "ALL", label: `All (${stats.total})` },
    { key: "CATALOG", label: "Catalog" },
    { key: "GOVERNANCE", label: "Governance" },
    { key: "MODERATION", label: "Moderation" },
  ];

  return (
    <div className="space-y-6 pb-24">
      {/* Header + Sub-View Switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className={cn(TYPOGRAPHY.h2, "text-foreground")}>
              Audit Logs
            </h1>
            <Badge
              variant="outline"
              className={cn(
                TYPOGRAPHY.meta,
                "rounded-full border-border bg-card px-2.5 py-0.5 font-mono text-muted-foreground"
              )}
            >
              READ-ONLY · IMMUTABLE
            </Badge>
          </div>
          <p className={cn(TYPOGRAPHY.bodySm, "mt-1 text-muted-foreground")}>
            Append-only administrative activity trail across catalog, moderation
            &amp; user governance ·{" "}
            <span className={TYPOGRAPHY.code}>{ROUTES.ADMIN.AUDIT_LOGS}</span>
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1 self-start sm:self-auto">
          <Link
            href={ROUTES.ADMIN.USERS}
            className={cn(
              TYPOGRAPHY.meta,
              "rounded-full px-4 py-1.5 text-muted-foreground transition-colors hover:text-foreground"
            )}
          >
            Users Directory
          </Link>
          <Link
            href={ROUTES.ADMIN.AUDIT_LOGS}
            aria-current="page"
            className={cn(
              TYPOGRAPHY.meta,
              "rounded-full bg-foreground px-4 py-1.5 text-background"
            )}
          >
            Audit Logs
          </Link>
        </div>
      </div>

      {/* Top Bento Summary Row */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Hero Audit Counter */}
        <article className="flex flex-col justify-between gap-4 rounded-2xl bg-foreground p-6 text-background shadow-sm lg:col-span-5">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-32 bg-background/15" />
              <Skeleton className="h-10 w-24 bg-background/15" />
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between">
                <div>
                  <span
                    className={cn(
                      TYPOGRAPHY.meta,
                      "block text-background/75"
                    )}
                  >
                    Recorded Events
                  </span>
                  <div className="mt-1 flex items-center gap-3">
                    <span
                      className={cn(
                        TYPOGRAPHY.hero,
                        "tabular-nums text-background"
                      )}
                    >
                      {stats.total.toLocaleString()}
                    </span>
                    <Badge
                      variant="outline"
                      className={cn(
                        TYPOGRAPHY.meta,
                        "rounded-full border-background/20 bg-background/10 font-mono text-background"
                      )}
                    >
                      APPEND-ONLY
                    </Badge>
                  </div>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-background/15 text-background">
                  <ShieldCheck className="h-5 w-5" />
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 border-t border-background/15 pt-3">
                <div>
                  <span
                    className={cn(
                      TYPOGRAPHY.bodyXs,
                      "block text-background/70"
                    )}
                  >
                    Admin
                  </span>
                  <span
                    className={cn(
                      TYPOGRAPHY.label,
                      "font-mono tabular-nums text-background"
                    )}
                  >
                    {stats.admin}
                  </span>
                </div>
                <div>
                  <span
                    className={cn(
                      TYPOGRAPHY.bodyXs,
                      "block text-background/70"
                    )}
                  >
                    Moderation
                  </span>
                  <span
                    className={cn(
                      TYPOGRAPHY.label,
                      "font-mono tabular-nums text-background"
                    )}
                  >
                    {stats.moderation}
                  </span>
                </div>
                <div>
                  <span
                    className={cn(
                      TYPOGRAPHY.bodyXs,
                      "block text-background/70"
                    )}
                  >
                    Super Admin
                  </span>
                  <span
                    className={cn(
                      TYPOGRAPHY.label,
                      "font-mono tabular-nums text-background"
                    )}
                  >
                    {stats.superAdmin}
                  </span>
                </div>
              </div>
            </>
          )}
        </article>

        {/* Event Categories Breakdown */}
        <article className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm lg:col-span-7">
          <header className="flex items-center justify-between">
            <div>
              <h2 className={cn(TYPOGRAPHY.h4, "text-foreground")}>
                Event Categories
              </h2>
              <p className={cn(TYPOGRAPHY.bodyXs, "text-muted-foreground")}>
                Immutable mutations grouped by domain
              </p>
            </div>
            <span
              className={cn(
                TYPOGRAPHY.meta,
                "font-mono text-muted-foreground"
              )}
            >
              NO DELETE ENDPOINTS
            </span>
          </header>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-muted/50 p-3.5">
              <span
                className={cn(
                  TYPOGRAPHY.bodyXs,
                  "block text-muted-foreground"
                )}
              >
                Catalog &amp; Taxonomy
              </span>
              <span
                className={cn(
                  TYPOGRAPHY.h3,
                  "mt-1 block tabular-nums text-foreground"
                )}
              >
                {stats.catalog}
              </span>
            </div>
            <div className="rounded-xl bg-muted/50 p-3.5">
              <span
                className={cn(
                  TYPOGRAPHY.bodyXs,
                  "block text-muted-foreground"
                )}
              >
                Review Moderation
              </span>
              <span
                className={cn(
                  TYPOGRAPHY.h3,
                  "mt-1 block tabular-nums text-foreground"
                )}
              >
                {stats.moderation}
              </span>
            </div>
            <div className="rounded-xl bg-destructive/10 p-3.5">
              <span className={cn(TYPOGRAPHY.bodyXs, "block text-destructive")}>
                User Governance
              </span>
              <span
                className={cn(
                  TYPOGRAPHY.h3,
                  "mt-1 block tabular-nums text-destructive"
                )}
              >
                {stats.governance}
              </span>
            </div>
          </div>
        </article>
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

      {/* Immutable Audit Trail Table */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-border p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className={cn(TYPOGRAPHY.h3, "text-foreground")}>
              Immutable Activity Ledger
            </h2>
            <p className={cn(TYPOGRAPHY.bodyXs, "text-muted-foreground")}>
              UTC timestamps, actor roles, and structured entity diffs
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {filterButtons.map((btn) => {
              const active = category === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setCategory(btn.key)}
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

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-border bg-muted/40 text-muted-foreground">
              <tr>
                <th className={cn(TYPOGRAPHY.meta, "px-5 py-3")}>
                  Event &amp; Timestamp
                </th>
                <th className={cn(TYPOGRAPHY.meta, "px-4 py-3")}>Actor</th>
                <th className={cn(TYPOGRAPHY.meta, "px-4 py-3")}>Action</th>
                <th className={cn(TYPOGRAPHY.meta, "px-4 py-3")}>
                  Target Entity
                </th>
                <th className={cn(TYPOGRAPHY.meta, "px-5 py-3")}>
                  Immutable Diff
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-5 py-3.5">
                      <Skeleton className="h-8 w-40" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-8 w-28" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-6 w-24 rounded" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-8 w-28" />
                    </td>
                    <td className="px-5 py-3.5">
                      <Skeleton className="h-4 w-44" />
                    </td>
                  </tr>
                ))
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className={cn(
                      TYPOGRAPHY.bodySm,
                      "px-5 py-12 text-center text-muted-foreground"
                    )}
                  >
                    No audit events recorded yet.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const actorName =
                    log.adminId && typeof log.adminId === "object"
                      ? log.adminId.name
                      : "System / Admin";
                  const actorEmail =
                    log.adminId && typeof log.adminId === "object"
                      ? log.adminId.email
                      : "";
                  const actorRole =
                    log.adminId && typeof log.adminId === "object"
                      ? log.adminId.role
                      : "ADMIN";

                  return (
                    <tr
                      key={log._id}
                      className="transition-colors hover:bg-muted/40"
                    >
                      <td className="px-5 py-3.5">
                        <p
                          className={cn(
                            TYPOGRAPHY.meta,
                            "font-mono tabular-nums text-foreground"
                          )}
                        >
                          #{log._id.slice(-8).toUpperCase()}
                        </p>
                        <p
                          className={cn(
                            TYPOGRAPHY.bodyXs,
                            "font-mono tabular-nums text-muted-foreground"
                          )}
                        >
                          {formatUtcTimestamp(log.timestamp)}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className={cn(TYPOGRAPHY.label, "text-foreground")}>
                          {actorName}
                        </p>
                        <p
                          className={cn(
                            TYPOGRAPHY.bodyXs,
                            "font-mono text-muted-foreground"
                          )}
                        >
                          {actorRole}
                          {actorEmail ? ` · ${actorEmail}` : ""}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <Badge
                          variant="outline"
                          className={cn(
                            TYPOGRAPHY.meta,
                            "rounded px-2.5 py-0.5 font-mono",
                            getActionBadgeClass(log.action)
                          )}
                        >
                          {log.action}
                        </Badge>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className={cn(TYPOGRAPHY.bodySm, "text-foreground")}>
                          {log.entityType}
                        </p>
                        <p
                          className={cn(
                            TYPOGRAPHY.bodyXs,
                            "font-mono text-muted-foreground"
                          )}
                        >
                          id: {log.entityId}
                        </p>
                      </td>

                      <td
                        className={cn(
                          TYPOGRAPHY.bodyXs,
                          "px-5 py-3.5 font-mono text-muted-foreground"
                        )}
                      >
                        {formatDiffSummary(log.details)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/40 px-5 py-3">
          <span
            className={cn(
              TYPOGRAPHY.meta,
              "font-mono tabular-nums text-muted-foreground"
            )}
          >
            Showing {filteredLogs.length} of {stats.total} immutable events
          </span>
          <span
            className={cn(
              TYPOGRAPHY.meta,
              "font-mono text-muted-foreground"
            )}
          >
            APPEND-ONLY LEDGER
          </span>
        </div>
      </section>
    </div>
  );
}
