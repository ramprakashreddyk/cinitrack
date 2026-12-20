"use client";

import Link from "next/link";
import { ArrowUpRight, Film, Search, Users } from "lucide-react";
import {
  usePeopleDirectory,
  type DirectoryRoleTab,
} from "@/hooks/usePeopleDirectory";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { getVerdictStyle } from "@/lib/box-office-verdict";
import { cn } from "@/lib/utils";
import { PublicShell } from "@/components/shared/public-shell";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { BoxOfficeVerdict } from "@/types";

const ROLE_TABS: { value: DirectoryRoleTab; label: string }[] = [
  { value: "ALL", label: "All Talent" },
  { value: "DIRECTORS", label: "Directors" },
  { value: "ACTORS", label: "Heroes & Actors" },
  { value: "MUSIC", label: "Music Directors" },
];

const PROFESSION_LABELS: Record<string, string> = {
  ACTOR: "Actor",
  ACTRESS: "Actress",
  DIRECTOR: "Director",
  PRODUCER: "Producer",
  WRITER: "Writer",
  MUSIC_DIRECTOR: "Music Director",
  CINEMATOGRAPHER: "Cinematographer",
  EDITOR: "Editor",
  CREW: "Crew",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase() || "CT";
}

export function PeopleDirectoryView() {
  const {
    items,
    pagination,
    roleFilter,
    setRoleFilter,
    search,
    setSearch,
    setPage,
    isLoading,
    error,
    reload,
  } = usePeopleDirectory();

  return (
    <PublicShell>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Editorial Header */}
        <section className="relative overflow-hidden rounded-2xl border border-border bg-editorial p-6 text-editorial-foreground shadow-lg sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
          <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                <Users className="h-3.5 w-3.5" />
                <span>Career Track Records</span>
              </div>
              <h1 className={cn(TYPOGRAPHY.h1, "text-editorial-foreground")}>
                Directors &amp; Stars
              </h1>
              <p className="max-w-xl text-sm text-editorial-foreground/75">
                Explore complete filmographies, box office hit rates, and
                Blockbuster / Super Hit / Flop breakdowns for every director and
                lead star.
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-editorial-foreground/50" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search director or star..."
                className="border-editorial-foreground/20 bg-editorial-foreground/10 pl-9 text-editorial-foreground placeholder:text-editorial-foreground/50"
              />
            </div>
          </div>
        </section>

        {/* Role Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Tabs
            value={roleFilter}
            onValueChange={(v) => setRoleFilter(v as DirectoryRoleTab)}
            className="w-auto"
          >
            <TabsList className="flex h-auto flex-wrap justify-start gap-1">
              {ROLE_TABS.map((t) => (
                <TabsTrigger key={t.value} value={t.value}>
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <span className="font-mono text-xs text-muted-foreground">
            {pagination.total} profiles
          </span>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription className="flex items-center justify-between gap-4">
              <span>{error}</span>
              <Button variant="outline" size="sm" onClick={reload}>
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Directory Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} className="h-44 rounded-xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <Card className="border-border bg-card">
            <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
              <Users className="h-10 w-10 text-muted-foreground/50" />
              <h2 className={TYPOGRAPHY.h3}>No directors or stars found</h2>
              <p className={TYPOGRAPHY.bodySm}>
                Try clearing your search or switching role tabs.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((person) => {
              const countryName =
                typeof person.countryId === "object" && person.countryId
                  ? person.countryId.name
                  : null;
              const verdictEntries = (
                [
                  "BLOCKBUSTER",
                  "SUPER_HIT",
                  "HIT",
                  "AVERAGE",
                  "FLOP",
                ] as BoxOfficeVerdict[]
              )
                .map((key) => ({
                  key,
                  count: person.verdicts[key] ?? 0,
                  style: getVerdictStyle(key),
                }))
                .filter((x) => x.count > 0 && x.style);

              return (
                <Link
                  key={person._id}
                  href={ROUTES.PUBLIC.PERSON_PROFILE(person._id)}
                  className="group block"
                >
                  <Card className="flex h-full flex-col justify-between overflow-hidden border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg">
                    <div className="h-1 w-full bg-gradient-to-r from-primary via-primary/60 to-transparent" />
                    <CardContent className="flex flex-1 flex-col justify-between gap-4 p-4">
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/15 font-display text-sm font-bold text-primary">
                              {getInitials(person.name)}
                            </span>
                            <div className="min-w-0">
                              <h2 className="truncate font-display text-base font-bold text-foreground transition-colors group-hover:text-primary">
                                {person.name}
                              </h2>
                              <p className="truncate text-xs text-muted-foreground">
                                {person.professions
                                  .slice(0, 2)
                                  .map((p) => PROFESSION_LABELS[p] ?? p)
                                  .join(" · ")}
                                {countryName ? ` · ${countryName}` : ""}
                              </p>
                            </div>
                          </div>

                          <ArrowUpRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                        </div>

                        {/* Verdict Summary Pills */}
                        {verdictEntries.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {verdictEntries.map(({ key, count, style }) => (
                              <Badge
                                key={key}
                                variant="outline"
                                className={cn(
                                  "px-2 py-0.5 font-mono text-[10px] font-semibold",
                                  style!.badgeClass
                                )}
                              >
                                {count} {style!.label}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-muted-foreground">
                            View complete filmography &amp; credits
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between border-t border-border/60 pt-3 text-xs">
                        <span className="inline-flex items-center gap-1.5 font-mono text-muted-foreground">
                          <Film className="h-3.5 w-3.5 text-primary" />
                          {person.filmCount}{" "}
                          {person.filmCount === 1 ? "Film" : "Films"}
                        </span>
                        <span className="font-semibold text-primary">
                          Filmography →
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}

        {!isLoading && items.length > 0 && (
          <PaginationBar pagination={pagination} onPageChange={setPage} />
        )}
      </div>
    </PublicShell>
  );
}
