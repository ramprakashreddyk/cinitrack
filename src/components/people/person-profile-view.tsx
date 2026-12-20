"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  Film,
  Flame,
  RefreshCw,
  Star,
  Users,
} from "lucide-react";
import {
  usePersonProfile,
  type FilmographyTab,
  type VerdictFilter,
} from "@/hooks/usePersonProfile";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import {
  BOX_OFFICE_VERDICT_OPTIONS,
  getVerdictStyle,
} from "@/lib/box-office-verdict";
import { formatCompactCurrency } from "@/lib/currency-input";
import { cn } from "@/lib/utils";
import { PublicShell } from "@/components/shared/public-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";

function formatProfession(prof: string): string {
  return prof
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase() || "CT";
}

export function PersonProfileView({ personId }: { personId: string }) {
  const {
    person,
    credits,
    grouped,
    stats,
    verdictStats,
    collaborators,
    displayedCredits,
    activeTab,
    setActiveTab,
    verdictFilter,
    setVerdictFilter,
    bioExpanded,
    setBioExpanded,
    isLoading,
    error,
    reload,
  } = usePersonProfile(personId);

  if (isLoading) {
    return (
      <PublicShell>
        <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
          <Skeleton className="h-60 w-full rounded-2xl" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-44 rounded-xl" />
            ))}
          </div>
        </div>
      </PublicShell>
    );
  }

  if (error || !person) {
    return (
      <PublicShell>
        <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-12 sm:px-6">
          <Button asChild variant="ghost" size="sm" className="gap-1.5">
            <Link href={ROUTES.PUBLIC.PEOPLE}>
              <ArrowLeft className="h-4 w-4" />
              Back to Directors &amp; Stars
            </Link>
          </Button>
          <Alert variant="destructive">
            <AlertDescription className="flex items-center justify-between gap-4">
              <span>{error ?? "Person not found"}</span>
              <Button variant="outline" size="sm" onClick={reload}>
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      </PublicShell>
    );
  }

  const countryName =
    person.countryId && typeof person.countryId === "object"
      ? person.countryId.name
      : null;

  const allRoleTabs: { key: FilmographyTab; label: string; count: number }[] = [
    { key: "ALL", label: "All", count: stats.totalMovies },
    {
      key: "DIRECTING",
      label: "Directing",
      count: grouped?.directing.length ?? 0,
    },
    { key: "ACTING", label: "Acting", count: grouped?.acting.length ?? 0 },
    { key: "MUSIC", label: "Music", count: grouped?.music.length ?? 0 },
    { key: "WRITING", label: "Writing", count: grouped?.writing.length ?? 0 },
    {
      key: "PRODUCTION",
      label: "Producing",
      count: grouped?.production.length ?? 0,
    },
    { key: "CREW", label: "Crew", count: grouped?.crew.length ?? 0 },
  ];
  const roleTabs = allRoleTabs.filter((t) => t.key === "ALL" || t.count > 0);

  const bio = person.biography?.trim() ?? "";
  const isLongBio = bio.length > 260;

  return (
    <PublicShell>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1.5">
            <Link href={ROUTES.PUBLIC.PEOPLE}>
              <ArrowLeft className="h-4 w-4" />
              All Directors &amp; Stars
            </Link>
          </Button>
        </div>

        {/* 1. Editorial Career Dossier Header */}
        <section className="relative overflow-hidden rounded-2xl border border-border bg-editorial p-6 text-editorial-foreground shadow-xl sm:p-10">
          <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 flex items-center overflow-hidden pr-8 select-none"
          >
            <span className="font-display text-7xl font-black uppercase leading-none tracking-tighter text-editorial-foreground/[0.04] lg:text-9xl">
              {getInitials(person.name)}
            </span>
          </div>

          <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left 7 cols: Bio & Identity */}
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                {person.professions?.map((prof) => (
                  <Badge
                    key={prof}
                    className="bg-primary px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-primary-foreground"
                  >
                    {formatProfession(prof)}
                  </Badge>
                ))}
                {verdictStats.hitStreak >= 2 && (
                  <Badge
                    variant="outline"
                    className="gap-1 border-primary/50 bg-primary/15 font-mono text-xs text-primary"
                  >
                    <Flame className="h-3.5 w-3.5" />
                    {verdictStats.hitStreak}-Film Hit Streak
                  </Badge>
                )}
              </div>

              <div className="space-y-1.5">
                <h1 className={cn(TYPOGRAPHY.hero, "text-editorial-foreground")}>
                  {person.name}
                </h1>
                <p className="font-mono text-xs uppercase tracking-wider text-editorial-foreground/65">
                  {[
                    person.originalName,
                    countryName,
                    stats.industries.join(", "),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>

              {bio && (
                <div className="max-w-2xl space-y-1">
                  <p className="text-sm leading-relaxed text-editorial-foreground/80">
                    {isLongBio && !bioExpanded
                      ? `${bio.slice(0, 260)}...`
                      : bio}
                  </p>
                  {isLongBio && (
                    <button
                      type="button"
                      onClick={() => setBioExpanded((prev) => !prev)}
                      className="cursor-pointer font-mono text-xs font-semibold text-primary hover:underline"
                    >
                      {bioExpanded ? "Show less" : "Read more"}
                    </button>
                  )}
                </div>
              )}

              {/* Top Collaborators */}
              {collaborators.length > 0 && (
                <div className="space-y-2 pt-2">
                  <p className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-editorial-foreground/60">
                    <Users className="h-3.5 w-3.5 text-primary" />
                    Frequent Collaborators
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {collaborators.map((c) => (
                      <Link
                        key={c._id}
                        href={ROUTES.PUBLIC.PERSON_PROFILE(c._id)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-editorial-foreground/15 bg-editorial-foreground/10 px-2.5 py-1 text-xs text-editorial-foreground/90 transition-colors hover:border-primary hover:text-primary"
                      >
                        <span className="font-medium">{c.name}</span>
                        <span className="font-mono text-[10px] opacity-70">
                          ({c.filmCount})
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right 5 cols: Career Box Office Scorecard */}
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-editorial-foreground/15 bg-editorial-foreground/[0.04] p-5 backdrop-blur-sm lg:col-span-5">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                  <Award className="h-4 w-4" />
                  Box Office Track Record
                </span>
                {verdictStats.successRate !== null && (
                  <Badge className="bg-primary font-mono text-xs font-bold text-primary-foreground">
                    {verdictStats.successRate}% Success Rate
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg border border-editorial-foreground/10 bg-editorial-foreground/[0.03] p-3">
                  <p className="font-mono text-2xl font-bold text-editorial-foreground">
                    {stats.totalMovies}
                  </p>
                  <p className="font-mono text-[10px] uppercase text-editorial-foreground/60">
                    Total Films
                  </p>
                </div>
                <div className="rounded-lg border border-editorial-foreground/10 bg-editorial-foreground/[0.03] p-3">
                  <p className="font-mono text-2xl font-bold text-primary">
                    {verdictStats.BLOCKBUSTER +
                      verdictStats.SUPER_HIT +
                      verdictStats.HIT}
                  </p>
                  <p className="font-mono text-[10px] uppercase text-editorial-foreground/60">
                    Hits+
                  </p>
                </div>
                <div className="rounded-lg border border-editorial-foreground/10 bg-editorial-foreground/[0.03] p-3">
                  <p className="font-mono text-2xl font-bold text-editorial-foreground">
                    {verdictStats.AVERAGE + verdictStats.FLOP}
                  </p>
                  <p className="font-mono text-[10px] uppercase text-editorial-foreground/60">
                    Avg / Flop
                  </p>
                </div>
              </div>

              {/* Clickable Verdict Breakdown Pills */}
              <div className="space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-editorial-foreground/60">
                  Filter filmography by verdict:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {BOX_OFFICE_VERDICT_OPTIONS.map((opt) => {
                    const count = verdictStats[opt.value];
                    const style = getVerdictStyle(opt.value);
                    const isSelected = verdictFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          setVerdictFilter(isSelected ? "ALL" : opt.value)
                        }
                        className={cn(
                          "inline-flex items-center gap-1 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold transition-all",
                          isSelected
                            ? "ring-2 ring-primary ring-offset-1 ring-offset-editorial"
                            : "opacity-90 hover:opacity-100",
                          style?.badgeClass
                        )}
                      >
                        <span>{opt.label}</span>
                        <span>({count})</span>
                      </button>
                    );
                  })}
                  {verdictFilter !== "ALL" && (
                    <button
                      type="button"
                      onClick={() => setVerdictFilter("ALL")}
                      className="rounded-md border border-editorial-foreground/20 px-2 py-1 font-mono text-[11px] text-editorial-foreground/75 hover:text-editorial-foreground"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Role Filter Tabs + Filmography Grid */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {roleTabs.map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors",
                      active
                        ? "bg-primary font-semibold text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    )}
                  >
                    {tab.label} ({tab.count})
                  </button>
                );
              })}
            </div>

            <span className="font-mono text-xs text-muted-foreground">
              Showing {displayedCredits.length}{" "}
              {displayedCredits.length === 1 ? "entry" : "entries"}
            </span>
          </div>

          {displayedCredits.length === 0 ? (
            <Card className="border-border bg-card">
              <CardContent className="flex flex-col items-center gap-2 py-14 text-center">
                <Film className="h-8 w-8 text-muted-foreground/50" />
                <p className={TYPOGRAPHY.bodySm}>
                  No filmography entries match this filter.
                </p>
                {verdictFilter !== "ALL" && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setVerdictFilter("ALL")}
                  >
                    Clear Verdict Filter
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {displayedCredits.map((item) => {
                const m = item.movie;
                const year = m.primaryReleaseDate
                  ? new Date(m.primaryReleaseDate).getUTCFullYear()
                  : "TBA";
                const verdictStyle = getVerdictStyle(m.boxOfficeVerdict);
                const grossText = formatCompactCurrency(
                  m.grossCollection,
                  m.currency
                );
                const rating =
                  m.averageRating && m.averageRating > 0
                    ? m.averageRating.toFixed(1)
                    : null;

                return (
                  <Link
                    key={String(item._id)}
                    href={ROUTES.PUBLIC.MOVIE_DETAILS(m.slug)}
                    className="group block"
                  >
                    <Card
                      className={cn(
                        "flex h-full flex-col justify-between overflow-hidden border-border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-lg",
                        verdictStyle?.cardBorderClass
                      )}
                    >
                      <div
                        className={cn(
                          "h-1.5 w-full",
                          verdictStyle
                            ? verdictStyle.stripClass
                            : "bg-gradient-to-r from-primary via-primary/70 to-transparent"
                        )}
                      />

                      <CardContent className="flex flex-1 flex-col justify-between gap-4 p-4">
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge
                                variant="secondary"
                                className="font-mono text-[10px]"
                              >
                                {year}
                              </Badge>
                              {verdictStyle && (
                                <Badge
                                  variant="outline"
                                  className={cn(
                                    "text-[10px] font-bold uppercase tracking-wider",
                                    verdictStyle.badgeClass
                                  )}
                                >
                                  {verdictStyle.label}
                                </Badge>
                              )}
                            </div>

                            {rating && (
                              <div className="inline-flex items-center gap-1 rounded-md bg-primary/15 px-2 py-0.5 font-mono text-xs font-bold text-primary">
                                <Star className="h-3 w-3 fill-primary text-primary" />
                                <span>{rating}</span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-start justify-between gap-2">
                            <h3 className="line-clamp-2 font-display text-base font-bold text-foreground transition-colors group-hover:text-primary">
                              {m.title}
                            </h3>
                            <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground opacity-0 transition-all group-hover:opacity-100 group-hover:text-primary" />
                          </div>

                          <p className="text-xs text-muted-foreground">
                            <span className="font-semibold text-foreground/90">
                              {item.characterName
                                ? `${item.role} (${item.characterName})`
                                : item.role}
                            </span>
                            {m.filmIndustryId?.name
                              ? ` · ${m.filmIndustryId.name}`
                              : ""}
                          </p>
                        </div>

                        <div className="flex items-center justify-between border-t border-border/60 pt-3 text-xs">
                          {grossText ? (
                            <span className="font-mono font-bold text-primary">
                              Gross {grossText}
                            </span>
                          ) : (
                            <span className="font-mono text-muted-foreground">
                              {m.runtime ? `${m.runtime} min` : "Feature"}
                            </span>
                          )}
                          <span className="font-semibold text-muted-foreground transition-colors group-hover:text-primary">
                            Details →
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </PublicShell>
  );
}
