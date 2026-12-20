"use client";

import Link from "next/link";
import {
  Search,
  UserCog,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import {
  useUserManagement,
  type UserFilterKey,
} from "@/hooks/useUserManagement";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "U";
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "Never";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function UserManagement() {
  const {
    filteredUsers,
    stats,
    isLoading,
    error,
    isMutating,
    filter,
    setFilter,
    search,
    setSearch,
    pendingAction,
    setPendingAction,
    executePendingAction,
    reload,
  } = useUserManagement();

  const filterButtons: { key: UserFilterKey; label: string }[] = [
    { key: "ALL", label: `All (${stats.total})` },
    { key: "SUPER_ADMIN", label: "Super Admin" },
    { key: "ADMIN", label: "Admin" },
    { key: "USER", label: "User" },
    { key: "SUSPENDED", label: "Suspended" },
  ];

  const actionTitle =
    pendingAction?.type === "ROLE"
      ? pendingAction.nextRole === "ADMIN"
        ? "Promote User to Admin"
        : "Demote Admin to User"
      : pendingAction?.nextStatus === "SUSPENDED"
        ? "Suspend User Account"
        : "Activate User Account";

  const actionDescription =
    pendingAction?.type === "ROLE"
      ? `Change ${pendingAction.user.name}'s role from ${pendingAction.user.role} to ${pendingAction.nextRole}? Their existing session will be refreshed and this change will be logged.`
      : pendingAction?.nextStatus === "SUSPENDED"
        ? `Suspend ${pendingAction?.user.name} (${pendingAction?.user.email})? They will be immediately signed out and blocked from accessing protected endpoints.`
        : `Restore active access for ${pendingAction?.user.name} (${pendingAction?.user.email})?`;

  return (
    <div className="space-y-6 pb-24">
      {/* Header + Sub-View Switcher */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className={cn(TYPOGRAPHY.h2, "text-foreground")}>
              User Management
            </h1>
            <Badge
              variant="outline"
              className={cn(
                TYPOGRAPHY.meta,
                "rounded-full border-transparent bg-destructive/10 px-2.5 py-0.5 font-mono text-destructive"
              )}
            >
              SUPER_ADMIN ONLY
            </Badge>
          </div>
          <p className={cn(TYPOGRAPHY.bodySm, "mt-1 text-muted-foreground")}>
            Activate or suspend accounts, and promote or demote Admin curators ·{" "}
            <span className={TYPOGRAPHY.code}>{ROUTES.ADMIN.USERS}</span>
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1 self-start sm:self-auto">
          <Link
            href={ROUTES.ADMIN.USERS}
            aria-current="page"
            className={cn(
              TYPOGRAPHY.meta,
              "rounded-full bg-foreground px-4 py-1.5 text-background"
            )}
          >
            Users Directory
          </Link>
          <Link
            href={ROUTES.ADMIN.AUDIT_LOGS}
            className={cn(
              TYPOGRAPHY.meta,
              "rounded-full px-4 py-1.5 text-muted-foreground transition-colors hover:text-foreground"
            )}
          >
            Audit Logs
          </Link>
        </div>
      </div>

      {/* Top Bento Summary Row */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Hero Account Stats */}
        <article className="flex flex-col justify-between gap-4 rounded-2xl bg-foreground p-6 text-background shadow-sm lg:col-span-4">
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
                    Total Accounts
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
                  </div>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-background/15 text-background">
                  <UserCog className="h-5 w-5" />
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 border-t border-background/15 pt-3">
                <div>
                  <span
                    className={cn(
                      TYPOGRAPHY.bodyXs,
                      "block text-background/70"
                    )}
                  >
                    Active
                  </span>
                  <span
                    className={cn(
                      TYPOGRAPHY.label,
                      "font-mono tabular-nums text-background"
                    )}
                  >
                    {stats.active.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span
                    className={cn(
                      TYPOGRAPHY.bodyXs,
                      "block text-background/70"
                    )}
                  >
                    Suspended
                  </span>
                  <span
                    className={cn(
                      TYPOGRAPHY.label,
                      "font-mono tabular-nums text-background"
                    )}
                  >
                    {stats.suspended.toLocaleString()}
                  </span>
                </div>
              </div>
            </>
          )}
        </article>

        {/* Role Distribution */}
        <article className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm lg:col-span-4">
          <header>
            <h2 className={cn(TYPOGRAPHY.h4, "text-foreground")}>
              Role Distribution
            </h2>
            <p className={cn(TYPOGRAPHY.bodyXs, "text-muted-foreground")}>
              Access tiers across CineTrack
            </p>
          </header>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-muted/50 p-3">
              <span
                className={cn(
                  TYPOGRAPHY.bodyXs,
                  "block font-mono text-muted-foreground"
                )}
              >
                SUPER_ADMIN
              </span>
              <span
                className={cn(
                  TYPOGRAPHY.h3,
                  "mt-1 block tabular-nums text-foreground"
                )}
              >
                {stats.superAdmin}
              </span>
            </div>
            <div className="rounded-xl bg-muted/50 p-3">
              <span
                className={cn(
                  TYPOGRAPHY.bodyXs,
                  "block font-mono text-muted-foreground"
                )}
              >
                ADMIN
              </span>
              <span
                className={cn(
                  TYPOGRAPHY.h3,
                  "mt-1 block tabular-nums text-foreground"
                )}
              >
                {stats.admin}
              </span>
            </div>
            <div className="rounded-xl bg-muted/50 p-3">
              <span
                className={cn(
                  TYPOGRAPHY.bodyXs,
                  "block font-mono text-muted-foreground"
                )}
              >
                USER
              </span>
              <span
                className={cn(
                  TYPOGRAPHY.h3,
                  "mt-1 block tabular-nums text-foreground"
                )}
              >
                {stats.user}
              </span>
            </div>
          </div>
        </article>

        {/* Account Governance */}
        <article className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-6 shadow-sm lg:col-span-4">
          <header className="flex items-center justify-between">
            <div>
              <h2 className={cn(TYPOGRAPHY.h4, "text-foreground")}>
                Account Governance
              </h2>
              <p className={cn(TYPOGRAPHY.bodyXs, "text-muted-foreground")}>
                Session-safe RBAC &amp; audit protection
              </p>
            </div>
            <Badge
              variant="secondary"
              className={cn(TYPOGRAPHY.meta, "rounded-full font-mono")}
            >
              AUDITED
            </Badge>
          </header>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3.5 py-2.5">
              <span className={cn(TYPOGRAPHY.bodyXs, "text-foreground")}>
                Curators (Admin + Super Admin)
              </span>
              <span
                className={cn(
                  TYPOGRAPHY.label,
                  "font-mono tabular-nums text-foreground"
                )}
              >
                {stats.admin + stats.superAdmin}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-destructive/10 px-3.5 py-2.5">
              <span className={cn(TYPOGRAPHY.bodyXs, "text-destructive")}>
                Suspended Accounts
              </span>
              <span
                className={cn(
                  TYPOGRAPHY.label,
                  "font-mono tabular-nums text-destructive"
                )}
              >
                {stats.suspended}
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

      {/* Users Directory Table */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-border p-5 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-1.5">
            {filterButtons.map((btn) => {
              const active = filter === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => setFilter(btn.key)}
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

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by name or email..."
              className="rounded-full pl-9"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-border bg-muted/40 text-muted-foreground">
              <tr>
                <th className={cn(TYPOGRAPHY.meta, "px-5 py-3")}>
                  User Account
                </th>
                <th className={cn(TYPOGRAPHY.meta, "px-4 py-3")}>Role</th>
                <th className={cn(TYPOGRAPHY.meta, "px-4 py-3")}>Status</th>
                <th className={cn(TYPOGRAPHY.meta, "px-4 py-3")}>
                  Joined / Last Login
                </th>
                <th className={cn(TYPOGRAPHY.meta, "px-5 py-3 text-right")}>
                  Governance Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-5 py-3.5">
                      <Skeleton className="h-9 w-48" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-6 w-20 rounded-full" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-6 w-20 rounded-full" />
                    </td>
                    <td className="px-4 py-3.5">
                      <Skeleton className="h-4 w-32" />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Skeleton className="ml-auto h-8 w-36 rounded-full" />
                    </td>
                  </tr>
                ))
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className={cn(
                      TYPOGRAPHY.bodySm,
                      "px-5 py-12 text-center text-muted-foreground"
                    )}
                  >
                    No user accounts match the current filter.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isSuperAdmin = user.role === "SUPER_ADMIN";
                  const isSuspended = user.status === "SUSPENDED";

                  return (
                    <tr
                      key={user._id}
                      className="transition-colors hover:bg-muted/40"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              TYPOGRAPHY.meta,
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono",
                              isSuperAdmin
                                ? "bg-foreground text-background"
                                : isSuspended
                                  ? "bg-destructive/15 text-destructive"
                                  : "border border-border bg-secondary text-foreground"
                            )}
                          >
                            {getInitials(user.name)}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={cn(
                                TYPOGRAPHY.label,
                                "truncate text-foreground"
                              )}
                            >
                              {user.name}
                            </p>
                            <p
                              className={cn(
                                TYPOGRAPHY.bodyXs,
                                "truncate font-mono text-muted-foreground"
                              )}
                            >
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <Badge
                          variant="outline"
                          className={cn(
                            TYPOGRAPHY.meta,
                            "rounded-full border-transparent px-2.5 py-0.5 font-mono",
                            isSuperAdmin
                              ? "bg-foreground text-background"
                              : user.role === "ADMIN"
                                ? "bg-primary text-primary-foreground"
                                : "bg-secondary text-secondary-foreground"
                          )}
                        >
                          {user.role}
                        </Badge>
                      </td>

                      <td className="px-4 py-3.5">
                        <Badge
                          variant="outline"
                          className={cn(
                            "rounded-full border-transparent px-2.5 py-0.5",
                            isSuspended
                              ? "bg-destructive/15 text-destructive"
                              : "bg-primary/15 text-primary"
                          )}
                        >
                          {isSuspended ? "Suspended" : "Active"}
                        </Badge>
                      </td>

                      <td
                        className={cn(
                          TYPOGRAPHY.bodyXs,
                          "px-4 py-3.5 font-mono text-muted-foreground"
                        )}
                      >
                        Joined {formatDate(user.createdAt)} · Last:{" "}
                        {formatDate(user.lastLoginAt)}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        {isSuperAdmin ? (
                          <span
                            className={cn(
                              TYPOGRAPHY.meta,
                              "font-mono text-muted-foreground"
                            )}
                          >
                            Protected Root
                          </span>
                        ) : (
                          <div className="inline-flex flex-wrap items-center justify-end gap-2">
                            {!isSuspended && (
                              <Button
                                type="button"
                                variant={
                                  user.role === "USER" ? "default" : "outline"
                                }
                                size="sm"
                                className="rounded-full"
                                onClick={() =>
                                  setPendingAction({
                                    user,
                                    type: "ROLE",
                                    nextRole:
                                      user.role === "USER" ? "ADMIN" : "USER",
                                  })
                                }
                              >
                                {user.role === "USER"
                                  ? "Promote to Admin"
                                  : "Demote to User"}
                              </Button>
                            )}

                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className={cn(
                                "rounded-full",
                                isSuspended
                                  ? "border-primary/30 bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary"
                                  : "border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive"
                              )}
                              onClick={() =>
                                setPendingAction({
                                  user,
                                  type: "STATUS",
                                  nextStatus: isSuspended
                                    ? "ACTIVE"
                                    : "SUSPENDED",
                                })
                              }
                            >
                              {isSuspended ? "Activate Account" : "Suspend"}
                            </Button>
                          </div>
                        )}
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
            Showing {filteredUsers.length} of {stats.total} accounts
          </span>
          <span className={cn(TYPOGRAPHY.bodyXs, "text-muted-foreground")}>
            All role &amp; status changes write to Audit Logs
          </span>
        </div>
      </section>

      {/* Confirmation Dialog */}
      <Dialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-primary" />
              {actionTitle}
            </DialogTitle>
            <DialogDescription>{actionDescription}</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <p className={cn(TYPOGRAPHY.bodySm, "text-muted-foreground")}>
              This governance action is recorded in the immutable Super Admin
              audit ledger.
            </p>
          </DialogBody>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingAction(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant={
                pendingAction?.nextStatus === "SUSPENDED"
                  ? "destructive"
                  : "default"
              }
              disabled={isMutating}
              onClick={executePendingAction}
            >
              {isMutating ? "Applying..." : "Confirm Action"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
