"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  X,
  Film,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useMovieCatalog } from "@/hooks/useMovieCatalog";
import type {
  CatalogSortOption,
  CatalogStatusCategory,
} from "@/services/catalog.service";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";
import { PublicShell } from "@/components/shared/public-shell";
import { MovieCard } from "@/components/movies/movie-card";
import { TrailerModal } from "@/components/movies/trailer-modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TalentCombobox } from "@/components/admin/people/talent-combobox";
import { CompanyCombobox } from "@/components/admin/companies/company-combobox";
import type { MovieDepartment, ProductionType } from "@/types";

const STATUS_TABS: { key: CatalogStatusCategory; label: string }[] = [
  { key: "all", label: "All" },
  { key: "now-showing", label: "Now Showing" },
  { key: "upcoming", label: "Upcoming" },
  { key: "released", label: "Released" },
];

const SORT_OPTIONS: { value: CatalogSortOption; label: string }[] = [
  { value: "newest", label: "Newest Release" },
  { value: "rating", label: "Highest Rated" },
  { value: "collection", label: "Top Collection" },
  { value: "oldest", label: "Oldest Release" },
  { value: "title_asc", label: "Title A–Z" },
  { value: "title_desc", label: "Title Z–A" },
];

const PRODUCTION_TYPES: { value: ProductionType; label: string }[] = [
  { value: "THEATRICAL", label: "Theatrical" },
  { value: "DIGITAL_STREAMING", label: "Digital Streaming" },
  { value: "FESTIVAL_PREMIERE", label: "Festival Premiere" },
  { value: "PHYSICAL_MEDIA", label: "Physical Media" },
  { value: "HYBRID", label: "Hybrid" },
];

const DEPARTMENTS: { value: MovieDepartment; label: string }[] = [
  { value: "DIRECTING", label: "Director" },
  { value: "MUSIC", label: "Music Director" },
  { value: "ACTING", label: "Actor / Cast" },
  { value: "WRITING", label: "Writer" },
  { value: "PRODUCTION", label: "Producer" },
  { value: "CAMERA", label: "Cinematographer" },
  { value: "EDITING", label: "Editor" },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase() || "CT";
}

export function MovieDiscovery() {
  const {
    filters,
    movies,
    pagination,
    taxonomy,
    isLoading,
    error,
    suggestions,
    activeFilterCount,
    updateFilter,
    toggleGenre,
    clearAll,
    reload,
  } = useMovieCatalog();

  const [trayOpen, setTrayOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(e.target as Node)
      ) {
        setSpotlightOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const hasSuggestions =
    suggestions.movies.length > 0 ||
    suggestions.people.length > 0 ||
    suggestions.companies.length > 0;

  const selectedCountry = taxonomy?.countries.find(
    (c) => c._id === filters.countryId
  );
  const selectedIndustry = taxonomy?.filmIndustries.find(
    (i) => i._id === filters.industryId
  );

  const [trailerState, setTrailerState] = useState<{
    open: boolean;
    title: string;
    url?: string | null;
  }>({ open: false, title: "", url: null });

  return (
    <PublicShell>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-5 px-5">
        {/* Unified Command Row + Inline Filter Matrix */}
        <section className="flex flex-col gap-3.5 rounded-3xl border border-border bg-gradient-to-br from-primary/10 via-card to-emerald-500/10 p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h1 className={cn(TYPOGRAPHY.h1, "text-foreground")}>
                Discover Cinema
              </h1>
              <span
                className={cn(
                  TYPOGRAPHY.meta,
                  "rounded-full border border-border bg-card px-2.5 py-0.5 font-mono text-muted-foreground"
                )}
              >
                {pagination.total} FILMS
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="tablist"
                aria-label="Release status"
                className="inline-flex flex-wrap items-center gap-1 rounded-full border border-border bg-card p-1"
              >
                {STATUS_TABS.map((tab) => {
                  const active = filters.status === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => updateFilter("status", tab.key)}
                      className={cn(
                        TYPOGRAPHY.meta,
                        "cursor-pointer rounded-full px-3.5 py-1 transition-all duration-200",
                        active
                          ? "bg-gradient-to-br from-primary via-sky-500 to-cyan-500 text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <Select
                value={filters.sort}
                onValueChange={(v) =>
                  updateFilter("sort", v as CatalogSortOption)
                }
              >
                <SelectTrigger className="w-44 rounded-full bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Full-Width Spotlight Search Bar */}
          <div ref={searchBoxRef} className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" />
            <Input
              value={filters.search}
              onFocus={() => setSpotlightOpen(true)}
              onChange={(e) => {
                updateFilter("search", e.target.value);
                setSpotlightOpen(true);
              }}
              placeholder="Search Movies, Talent (Directors, Music Directors, Actors), or Production Houses..."
              className="h-11 rounded-2xl border-border bg-card pl-10 pr-16"
            />
            {filters.search ? (
              <button
                type="button"
                onClick={() => updateFilter("search", "")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <span
                className={cn(
                  TYPOGRAPHY.meta,
                  "pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded bg-primary/10 px-2 py-0.5 font-mono text-primary"
                )}
              >
                ⌘K
              </span>
            )}

            {/* Animated Spotlight Grouped Dropdown */}
            {spotlightOpen &&
              filters.search.trim().length >= 2 &&
              hasSuggestions && (
                <div className="absolute left-0 right-0 top-full z-30 mt-2 grid grid-cols-1 gap-3 rounded-2xl border border-border bg-card p-4 shadow-2xl animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 duration-200 md:grid-cols-3">
                  <div>
                    <p
                      className={cn(
                        TYPOGRAPHY.meta,
                        "mb-2 font-mono uppercase text-muted-foreground"
                      )}
                    >
                      Movies
                    </p>
                    <div className="space-y-1">
                      {suggestions.movies.length === 0 ? (
                        <p className={TYPOGRAPHY.bodyXs}>No matching movies</p>
                      ) : (
                        suggestions.movies.map((m) => (
                          <Link
                            key={m._id}
                            href={ROUTES.PUBLIC.MOVIE_DETAILS(m.slug)}
                            onClick={() => setSpotlightOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl p-1.5 transition-colors hover:bg-muted"
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-primary/25 bg-primary/15 font-display text-xs font-bold text-primary">
                              {m.title.slice(0, 2).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <p
                                className={cn(
                                  TYPOGRAPHY.label,
                                  "truncate text-foreground"
                                )}
                              >
                                {m.title}
                              </p>
                              <p className={TYPOGRAPHY.bodyXs}>
                                {m.primaryReleaseDate?.slice(0, 4) ?? ""}
                              </p>
                            </div>
                          </Link>
                        ))
                      )}
                    </div>
                  </div>

                  <div>
                    <p
                      className={cn(
                        TYPOGRAPHY.meta,
                        "mb-2 font-mono uppercase text-muted-foreground"
                      )}
                    >
                      Talent (Director / Music / Cast)
                    </p>
                    <div className="space-y-1">
                      {suggestions.people.length === 0 ? (
                        <p className={TYPOGRAPHY.bodyXs}>No matching talent</p>
                      ) : (
                        suggestions.people.map((p) => (
                          <button
                            key={p._id}
                            type="button"
                            onClick={() => {
                              updateFilter("personId", p._id);
                              updateFilter("personLabel", p.name);
                              updateFilter("search", "");
                              setSpotlightOpen(false);
                            }}
                            className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-1.5 text-left transition-colors hover:bg-muted"
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/15 font-mono text-xs font-semibold text-primary">
                              {getInitials(p.name)}
                            </span>
                            <div className="min-w-0">
                              <p
                                className={cn(
                                  TYPOGRAPHY.label,
                                  "truncate text-foreground"
                                )}
                              >
                                {p.name}
                              </p>
                              <p
                                className={cn(
                                  TYPOGRAPHY.bodyXs,
                                  "truncate"
                                )}
                              >
                                {p.professions?.slice(0, 2).join(", ") ||
                                  "Talent"}
                              </p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>

                  <div>
                    <p
                      className={cn(
                        TYPOGRAPHY.meta,
                        "mb-2 font-mono uppercase text-muted-foreground"
                      )}
                    >
                      Production Houses
                    </p>
                    <div className="space-y-1">
                      {suggestions.companies.length === 0 ? (
                        <p className={TYPOGRAPHY.bodyXs}>No matching studios</p>
                      ) : (
                        suggestions.companies.map((c) => (
                          <button
                            key={c._id}
                            type="button"
                            onClick={() => {
                              updateFilter("companyId", c._id);
                              updateFilter("companyLabel", c.name);
                              updateFilter("search", "");
                              setSpotlightOpen(false);
                            }}
                            className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-1.5 text-left transition-colors hover:bg-muted"
                          >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 font-mono text-xs text-primary">
                              {getInitials(c.name)}
                            </span>
                            <div className="min-w-0">
                              <p
                                className={cn(
                                  TYPOGRAPHY.label,
                                  "truncate text-foreground"
                                )}
                              >
                                {c.name}
                              </p>
                              <p className={TYPOGRAPHY.bodyXs}>{c.type}</p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}
          </div>

          {/* Inline Filter Ribbon + Active Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTrayOpen((prev) => !prev)}
              className={cn(
                TYPOGRAPHY.meta,
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 transition-all duration-200",
                trayOpen || activeFilterCount > 0
                  ? "border-primary bg-card text-primary shadow-sm"
                  : "border-border bg-card text-foreground hover:border-primary/50"
              )}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
            </button>

            {filters.genres.map((gId) => {
              const gName =
                taxonomy?.genres.find((g) => g._id === gId)?.name ?? "Genre";
              return (
                <button
                  key={gId}
                  type="button"
                  onClick={() => toggleGenre(gId)}
                  className={cn(
                    TYPOGRAPHY.meta,
                    "inline-flex cursor-pointer items-center gap-1 rounded-full bg-primary/15 px-3 py-1 text-primary transition-transform hover:scale-105"
                  )}
                >
                  <span>Genre: {gName}</span>
                  <X className="h-3 w-3" />
                </button>
              );
            })}

            {selectedIndustry && (
              <button
                type="button"
                onClick={() => updateFilter("industryId", "")}
                className={cn(
                  TYPOGRAPHY.meta,
                  "inline-flex cursor-pointer items-center gap-1 rounded-full bg-sky-500/15 px-3 py-1 text-sky-700 dark:text-sky-300"
                )}
              >
                <span>Industry: {selectedIndustry.name}</span>
                <X className="h-3 w-3" />
              </button>
            )}

            {selectedCountry && (
              <button
                type="button"
                onClick={() => updateFilter("countryId", "")}
                className={cn(
                  TYPOGRAPHY.meta,
                  "inline-flex cursor-pointer items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-700 dark:text-emerald-300"
                )}
              >
                <span>Country: {selectedCountry.name}</span>
                <X className="h-3 w-3" />
              </button>
            )}

            {filters.personId && (
              <button
                type="button"
                onClick={() => {
                  updateFilter("personId", "");
                  updateFilter("personLabel", "");
                  updateFilter("department", "");
                }}
                className={cn(
                  TYPOGRAPHY.meta,
                  "inline-flex cursor-pointer items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-emerald-700 dark:text-emerald-300"
                )}
              >
                <span>
                  {filters.department ? `${filters.department}: ` : "Talent: "}
                  {filters.personLabel || filters.personId.slice(-6)}
                </span>
                <X className="h-3 w-3" />
              </button>
            )}

            {filters.companyId && (
              <button
                type="button"
                onClick={() => {
                  updateFilter("companyId", "");
                  updateFilter("companyLabel", "");
                }}
                className={cn(
                  TYPOGRAPHY.meta,
                  "inline-flex cursor-pointer items-center gap-1 rounded-full bg-orange-500/15 px-3 py-1 text-orange-700 dark:text-orange-300"
                )}
              >
                <span>
                  Studio: {filters.companyLabel || filters.companyId.slice(-6)}
                </span>
                <X className="h-3 w-3" />
              </button>
            )}

            {(activeFilterCount > 0 || filters.search || filters.status !== "all") && (
              <button
                type="button"
                onClick={clearAll}
                className={cn(
                  TYPOGRAPHY.meta,
                  "ml-auto cursor-pointer text-rose-600 hover:underline dark:text-rose-400"
                )}
              >
                Clear All
              </button>
            )}
          </div>

          {/* Animated Expandable Filter Matrix */}
          {trayOpen && (
            <div className="space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm animate-in fade-in-0 zoom-in-95 slide-in-from-top-2 duration-200">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Select
                  value={filters.countryId || "ALL"}
                  onValueChange={(v) =>
                    updateFilter("countryId", v === "ALL" ? "" : v)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Country / Territory" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Countries</SelectItem>
                    {taxonomy?.countries.map((c) => (
                      <SelectItem key={c._id} value={c._id}>
                        {c.code ? `${c.code} · ${c.name}` : c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={filters.industryId || "ALL"}
                  onValueChange={(v) =>
                    updateFilter("industryId", v === "ALL" ? "" : v)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Film Industry" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Industries</SelectItem>
                    {taxonomy?.filmIndustries.map((ind) => (
                      <SelectItem key={ind._id} value={ind._id}>
                        {ind.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={filters.originalLanguage || "ALL"}
                  onValueChange={(v) =>
                    updateFilter("originalLanguage", v === "ALL" ? "" : v)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Languages</SelectItem>
                    {taxonomy?.languages.map((lang) => {
                      const code = (lang.code || lang.name).toLowerCase();
                      return (
                        <SelectItem key={lang._id} value={code}>
                          {lang.name}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>

                <Select
                  value={filters.productionType || "ALL"}
                  onValueChange={(v) =>
                    updateFilter(
                      "productionType",
                      v === "ALL" ? "" : (v as ProductionType)
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Production Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">All Production Types</SelectItem>
                    {PRODUCTION_TYPES.map((pt) => (
                      <SelectItem key={pt.value} value={pt.value}>
                        {pt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Role-Scoped Talent + Production House + Year */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Select
                  value={filters.department || "ALL"}
                  onValueChange={(v) =>
                    updateFilter(
                      "department",
                      v === "ALL" ? "" : (v as MovieDepartment)
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Talent Role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Any Role</SelectItem>
                    {DEPARTMENTS.map((d) => (
                      <SelectItem key={d.value} value={d.value}>
                        {d.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <TalentCombobox
                  value={filters.personId}
                  selectedLabel={filters.personLabel}
                  placeholder="Filter by Director / Music / Actor..."
                  onSelect={(p) => {
                    updateFilter("personId", p._id);
                    updateFilter("personLabel", p.name);
                  }}
                />

                <CompanyCombobox
                  value={filters.companyId}
                  selectedLabel={filters.companyLabel}
                  placeholder="Filter by Production House..."
                  onSelect={(c) => {
                    updateFilter("companyId", c._id);
                    updateFilter("companyLabel", c.name);
                  }}
                />

                <Input
                  type="number"
                  min={1888}
                  max={2100}
                  value={filters.year}
                  onChange={(e) => updateFilter("year", e.target.value)}
                  placeholder="Release Year (e.g. 2024)"
                />
              </div>

              {/* Multi-Select Genre Chips */}
              {taxonomy && taxonomy.genres.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span
                    className={cn(
                      TYPOGRAPHY.meta,
                      "mr-1 font-mono text-muted-foreground"
                    )}
                  >
                    GENRES:
                  </span>
                  {taxonomy.genres.map((g) => {
                    const selected = filters.genres.includes(g._id);
                    return (
                      <button
                        key={g._id}
                        type="button"
                        onClick={() => toggleGenre(g._id)}
                        className={cn(
                          TYPOGRAPHY.bodyXs,
                          "cursor-pointer rounded-full border px-3 py-1 transition-all duration-150",
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground"
                        )}
                      >
                        {g.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>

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

        {/* 3-Column Poster-Free Editorial Grid */}
        {isLoading ? (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-xl" />
            ))}
          </section>
        ) : movies.length === 0 ? (
          <section className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card px-6 py-20 text-center">
            <Film className="h-10 w-10 text-muted-foreground/50" />
            <h2 className={cn(TYPOGRAPHY.h3, "text-foreground")}>
              No movies match your filters
            </h2>
            <p className={cn(TYPOGRAPHY.bodySm, "max-w-md text-muted-foreground")}>
              Try clearing some filters or searching for a different title,
              director, music director, or production house.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-2 rounded-full"
              onClick={clearAll}
            >
              Reset All Filters
            </Button>
          </section>
        ) : (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {movies.map((movie) => (
              <MovieCard
                key={movie._id}
                movie={movie}
                showDate
                onWatchTrailer={(title, url) =>
                  setTrailerState({ open: true, title, url })
                }
              />
            ))}
          </section>
        )}

        {/* Compact Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              disabled={!pagination.hasPrevPage}
              onClick={() => updateFilter("page", filters.page - 1)}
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
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              disabled={!pagination.hasNextPage}
              onClick={() => updateFilter("page", filters.page + 1)}
            >
              Next
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      <TrailerModal
        open={trailerState.open}
        onOpenChange={(open) => setTrailerState((prev) => ({ ...prev, open }))}
        title={trailerState.title}
        trailerUrl={trailerState.url}
      />
    </PublicShell>
  );
}
