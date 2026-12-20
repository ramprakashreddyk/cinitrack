"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ROUTES } from "@/config/routes";
import type { MasterDataRecord } from "@/services/client/master-data.client";
import type { MovieRecord } from "@/services/client/movie.client";

interface TaxonomyMosaicProps {
  genres: MasterDataRecord[];
  industries: MasterDataRecord[];
  movies: MovieRecord[];
}

const BOTTOM_TINTS = [
  "linear-gradient(135deg, var(--tint-violet), var(--bg-surface))",
  "linear-gradient(135deg, var(--tint-indigo), var(--bg-surface))",
  "linear-gradient(135deg, var(--tint-coral), var(--bg-surface))",
  "linear-gradient(135deg, var(--tint-jade), var(--bg-surface))",
];

const TOP_TINTS = [
  {
    span: "lg:col-span-5",
    bg: "linear-gradient(135deg, var(--tint-indigo), var(--bg-surface))",
    color: "var(--accent-indigo)",
  },
  {
    span: "lg:col-span-4",
    bg: "linear-gradient(135deg, var(--tint-coral), var(--bg-surface))",
    color: "var(--accent-coral)",
  },
  {
    span: "lg:col-span-3",
    bg: "linear-gradient(135deg, var(--tint-blue), var(--bg-surface))",
    color: "var(--accent-blue)",
  },
];

export function TaxonomyMosaic({
  genres,
  industries,
  movies,
}: TaxonomyMosaicProps) {
  const industryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of movies) {
      const id =
        m.filmIndustryId && typeof m.filmIndustryId === "object"
          ? m.filmIndustryId._id
          : m.filmIndustryId;
      if (id) counts.set(id, (counts.get(id) ?? 0) + 1);
    }
    return counts;
  }, [movies]);

  const sortedIndustries = useMemo(() => {
    return [...industries]
      .sort(
        (a, b) =>
          (industryCounts.get(b._id) ?? 0) - (industryCounts.get(a._id) ?? 0)
      )
      .slice(0, 7);
  }, [industries, industryCounts]);

  if (sortedIndustries.length === 0 && genres.length === 0) return null;

  return (
    <section className="flex flex-col gap-7">
      <div>
        <span
          className="font-mono text-xs uppercase tracking-widest"
          style={{ color: "var(--accent-blue)" }}
        >
          06 / Global Film Industries
        </span>
        <h2 className="mt-1 font-display text-2xl font-bold text-foreground sm:text-4xl">
          Explore World Cinema
        </h2>
      </div>

      {sortedIndustries.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
          {sortedIndustries.map((ind, idx) => {
            const count = industryCounts.get(ind._id) ?? 0;
            const isTopRow = idx < 3;
            const topStyle = TOP_TINTS[idx];
            const isLast = idx === sortedIndustries.length - 1 && idx >= 3;

            return (
              <Link
                key={ind._id}
                href={`${ROUTES.PUBLIC.MOVIES}?industry=${encodeURIComponent(
                  ind._id
                )}`}
                className={`${
                  isTopRow ? topStyle.span : "lg:col-span-3"
                } group surface-panel relative flex flex-col justify-between overflow-hidden rounded-2xl p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/60 hover:shadow-lg ${
                  isTopRow ? "min-h-[140px]" : "gap-4 p-5"
                }`}
                style={{
                  background: isTopRow
                    ? topStyle.bg
                    : BOTTOM_TINTS[(idx - 3) % BOTTOM_TINTS.length],
                }}
              >
                <span className="pointer-events-none absolute -bottom-3 -right-2 font-display text-6xl font-bold tracking-tighter text-foreground/[0.04] transition-transform duration-300 group-hover:scale-110">
                  {ind.name.slice(0, 2).toUpperCase()}
                </span>
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono text-[11px] uppercase tracking-wider"
                    style={{
                      color: isTopRow
                        ? topStyle.color
                        : isLast
                        ? "var(--accent-jade)"
                        : "var(--text-secondary)",
                    }}
                  >
                    {typeof ind.countryId === "object" && ind.countryId
                      ? ind.countryId.name
                      : "Cinema Industry"}
                  </span>
                  {isTopRow && (
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>

                <div className="flex items-end justify-between gap-2">
                  <span
                    className={`font-display font-bold text-foreground ${
                      isTopRow ? "text-2xl" : "text-xl"
                    }`}
                  >
                    {ind.name}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {count} {count === 1 ? "film" : "films"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {genres.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="mr-2 font-mono text-xs uppercase text-muted-foreground">
            Genres:
          </span>
          {genres.slice(0, 10).map((genre) => (
            <Link
              key={genre._id}
              href={`${ROUTES.PUBLIC.MOVIES}?genre=${encodeURIComponent(
                genre._id
              )}`}
              className="surface-panel rounded-full px-3.5 py-1.5 font-sans text-xs font-medium text-foreground hover:border-primary/60"
            >
              {genre.name}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
