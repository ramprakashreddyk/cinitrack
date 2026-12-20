"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { formatCompactCurrency } from "@/lib/currency-input";
import type { MovieRecord } from "@/services/client/movie.client";
import { Skeleton } from "@/components/ui/skeleton";

interface TheatricalPulseProps {
  nowShowing: MovieRecord[];
  upcoming: MovieRecord[];
  recentlyReleased: MovieRecord[];
  industryMap: Map<string, string>;
  isLoading: boolean;
}

function getMovieIndustry(
  movie: MovieRecord,
  industryMap: Map<string, string>
): string {
  if (movie.filmIndustryId && typeof movie.filmIndustryId === "object") {
    return movie.filmIndustryId.name;
  }
  if (typeof movie.filmIndustryId === "string") {
    return industryMap.get(movie.filmIndustryId) ?? "Cinema";
  }
  return "Cinema";
}

function formatShortDate(dateStr?: string | null): string {
  if (!dateStr) return "TBA";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "TBA";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

function getUpcomingPill(dateStr?: string | null): string {
  if (!dateStr) return "TBA";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "TBA";
  const diff = Math.ceil((d.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (diff > 0 && diff <= 30) return `In ${diff}d`;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

const TIMELINE_DOTS = [
  { bg: "var(--tint-coral)", color: "var(--accent-coral)" },
  { bg: "var(--tint-indigo)", color: "var(--accent-indigo)" },
  { bg: "var(--tint-violet)", color: "var(--accent-violet)" },
];

export function TheatricalPulse({
  nowShowing,
  upcoming,
  recentlyReleased,
  industryMap,
  isLoading,
}: TheatricalPulseProps) {
  const nowList = nowShowing.slice(0, 3);
  const upList = upcoming.slice(0, 3);
  const recentList = recentlyReleased.slice(0, 3);

  return (
    <section id="happening-now" className="flex flex-col gap-7">
      <div>
        <span
          className="font-mono text-xs uppercase tracking-widest"
          style={{ color: "var(--accent-violet)" }}
        >
          02 / Theatrical &amp; Release Pulse
        </span>
        <h2 className="mt-1 font-display text-2xl font-bold text-foreground sm:text-4xl">
          What&apos;s Happening in Cinema?
        </h2>
      </div>

      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : (
        <div className="surface-panel grid grid-cols-1 divide-y divide-hairline overflow-hidden rounded-2xl border-hairline shadow-sm lg:grid-cols-3 lg:divide-x lg:divide-y-0">
          {/* Column 1: Now Showing */}
          <div className="flex flex-col gap-5 p-6 sm:p-7">
            <div
              className="-mx-6 -mt-6 mb-1 flex items-center justify-between border-b border-hairline px-6 py-4 sm:-mx-7 sm:-mt-7 sm:px-7"
              style={{
                background:
                  "linear-gradient(135deg, var(--tint-jade), transparent 80%)",
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full animate-pulse"
                  style={{ backgroundColor: "var(--accent-jade)" }}
                />
                <h3 className="font-display text-lg font-bold text-foreground">
                  Now Showing
                </h3>
              </div>
              <Link
                href={ROUTES.PUBLIC.MOVIES_NOW_SHOWING}
                className="font-mono text-xs font-semibold hover:underline"
                style={{ color: "var(--accent-jade)" }}
              >
                View All →
              </Link>
            </div>

            {nowList.length === 0 ? (
              <p className="py-6 text-xs text-muted-foreground">
                No active theatrical runs in the 10-day window.
              </p>
            ) : (
              <div className="flex flex-col divide-y divide-hairline border-hairline">
                {nowList.map((m) => (
                  <Link
                    key={m._id}
                    href={ROUTES.PUBLIC.MOVIE_DETAILS(m.slug)}
                    className="group flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-sans text-sm font-semibold text-foreground group-hover:underline">
                        {m.title}
                      </p>
                      <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                        {formatShortDate(m.primaryReleaseDate)} ·{" "}
                        {getMovieIndustry(m, industryMap)}
                        {m.boxOfficeVerdict ? ` · ${m.boxOfficeVerdict}` : ""}
                      </p>
                    </div>
                    {m.averageRating ? (
                      <span
                        className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-semibold"
                        style={{ color: "var(--accent-coral)" }}
                      >
                        <Star className="h-3 w-3 fill-current" />
                        {m.averageRating.toFixed(1)}
                      </span>
                    ) : (
                      <span
                        className="shrink-0 font-mono text-[11px] font-semibold"
                        style={{ color: "var(--accent-jade)" }}
                      >
                        In Theaters
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Coming Soon (Timeline Rail) */}
          <div className="flex flex-col gap-5 p-6 sm:p-7">
            <div
              className="-mx-6 -mt-6 mb-1 flex items-center justify-between border-b border-hairline px-6 py-4 sm:-mx-7 sm:-mt-7 sm:px-7"
              style={{
                background:
                  "linear-gradient(135deg, var(--tint-coral), transparent 80%)",
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: "var(--accent-coral)" }}
                />
                <h3 className="font-display text-lg font-bold text-foreground">
                  Coming Soon
                </h3>
              </div>
              <Link
                href={ROUTES.PUBLIC.MOVIES_UPCOMING}
                className="font-mono text-xs font-semibold hover:underline"
                style={{ color: "var(--accent-coral)" }}
              >
                View All →
              </Link>
            </div>

            {upList.length === 0 ? (
              <p className="py-6 text-xs text-muted-foreground">
                No upcoming releases scheduled yet.
              </p>
            ) : (
              <div className="relative flex flex-col gap-5 border-l-2 border-hairline pl-4">
                {upList.map((m, idx) => {
                  const tone = TIMELINE_DOTS[idx % TIMELINE_DOTS.length];
                  const dir =
                    m.directors?.[0]?.name ||
                    (typeof m.director === "string"
                      ? m.director
                      : m.director?.name);
                  const lead =
                    typeof m.leadActor === "string"
                      ? m.leadActor
                      : m.leadActor?.name;
                  return (
                    <Link
                      key={m._id}
                      href={ROUTES.PUBLIC.MOVIE_DETAILS(m.slug)}
                      className="group relative flex items-center justify-between gap-2"
                    >
                      <span
                        className="absolute -left-[21px] h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: tone.color }}
                      />
                      <div className="min-w-0">
                        <p className="truncate font-sans text-sm font-semibold text-foreground group-hover:underline">
                          {m.title}
                        </p>
                        <p className="truncate font-mono text-[11px] text-muted-foreground">
                          {[getMovieIndustry(m, industryMap), dir, lead]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                      <span
                        className="shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold"
                        style={{
                          backgroundColor: tone.bg,
                          color: tone.color,
                        }}
                      >
                        {getUpcomingPill(m.primaryReleaseDate)}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Column 3: Recently Released (Numbered Digest) */}
          <div className="flex flex-col gap-5 p-6 sm:p-7">
            <div
              className="-mx-6 -mt-6 mb-1 flex items-center justify-between border-b border-hairline px-6 py-4 sm:-mx-7 sm:-mt-7 sm:px-7"
              style={{
                background:
                  "linear-gradient(135deg, var(--tint-blue), transparent 80%)",
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: "var(--accent-blue)" }}
                />
                <h3 className="font-display text-lg font-bold text-foreground">
                  Recently Released
                </h3>
              </div>
              <Link
                href={`${ROUTES.PUBLIC.MOVIES}?status=released`}
                className="font-mono text-xs font-semibold hover:underline"
                style={{ color: "var(--accent-blue)" }}
              >
                View All →
              </Link>
            </div>

            {recentList.length === 0 ? (
              <p className="py-6 text-xs text-muted-foreground">
                No recent releases in the 11–45 day window.
              </p>
            ) : (
              <div className="flex flex-col divide-y divide-hairline border-hairline">
                {recentList.map((m, idx) => {
                  const gross =
                    m.grossCollection && m.grossCollection > 0
                      ? `${formatCompactCurrency(
                          m.grossCollection,
                          m.currency || "INR"
                        )} Reported`
                      : m.boxOfficeVerdict || getMovieIndustry(m, industryMap);
                  return (
                    <Link
                      key={m._id}
                      href={ROUTES.PUBLIC.MOVIE_DETAILS(m.slug)}
                      className="group flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="font-mono text-xs font-bold text-muted-foreground">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-sans text-sm font-semibold text-foreground group-hover:underline">
                            {m.title}
                          </p>
                          <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
                            {formatShortDate(m.primaryReleaseDate)} · {gross}
                          </p>
                        </div>
                      </div>
                      {m.averageRating ? (
                        <span
                          className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-semibold"
                          style={{ color: "var(--accent-coral)" }}
                        >
                          <Star className="h-3 w-3 fill-current" />
                          {m.averageRating.toFixed(1)}
                        </span>
                      ) : (
                        <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                          NR
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
