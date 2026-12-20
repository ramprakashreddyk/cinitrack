"use client";

import { useMemo } from "react";
import { Calendar, Gift } from "lucide-react";
import { TYPOGRAPHY } from "@/constants/typography";
import type { MovieRecord } from "@/services/client/movie.client";
import type { ReleaseBucketRecord } from "@/services/client/release-bucket.client";
import { formatReleaseDate, MovieCard } from "@/components/movies/movie-card";
import { MysteryBoxCard } from "@/components/home/mystery-box-card";

interface MysteryReleasesHubProps {
  movies: MovieRecord[];
  upcomingMovies: MovieRecord[];
  releaseBuckets: ReleaseBucketRecord[];
  industryMap: Map<string, string>;
  isLoading: boolean;
  onWatchTrailer?: (title: string, trailerUrl?: string | null) => void;
}

const MS_PER_DAY = 86_400_000;

function toUtcDayStartMs(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function formatRange(start: Date, end: Date): string {
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      timeZone: "UTC",
    });
  return `${fmt(start)} – ${fmt(end)}`;
}

function buildTeaserClues(
  list: MovieRecord[],
  industryMap: Map<string, string>
): string {
  const industries = new Set<string>();
  const genres = new Set<string>();

  for (const m of list) {
    if (m.filmIndustryId && typeof m.filmIndustryId === "object") {
      industries.add(m.filmIndustryId.name);
    } else if (typeof m.filmIndustryId === "string") {
      const name = industryMap.get(m.filmIndustryId);
      if (name) industries.add(name);
    }
    for (const g of m.genreIds ?? []) {
      if (typeof g === "object" && g.name) genres.add(g.name);
    }
  }

  const parts = [`${list.length} ${list.length === 1 ? "Film" : "Films"} inside`];
  if (industries.size > 0) {
    parts.push(Array.from(industries).slice(0, 3).join(", "));
  }
  if (genres.size > 0) {
    parts.push(Array.from(genres).slice(0, 3).join(" · "));
  }
  return parts.join(" — ");
}

function detectClash(list: MovieRecord[]): boolean {
  const dates = new Map<string, number>();
  for (const m of list) {
    if (!m.primaryReleaseDate) continue;
    const key = m.primaryReleaseDate.slice(0, 10);
    const count = (dates.get(key) ?? 0) + 1;
    if (count >= 2) return true;
    dates.set(key, count);
  }
  return false;
}

function ReleaseTimelineList({
  list,
  industryMap,
  onWatchTrailer,
}: {
  list: MovieRecord[];
  industryMap: Map<string, string>;
  onWatchTrailer?: (title: string, trailerUrl?: string | null) => void;
}) {
  return (
    <div className="relative space-y-5 pl-6 before:absolute before:bottom-3 before:left-2 before:top-3 before:w-0.5 before:bg-gradient-to-b before:from-primary before:via-primary/40 before:to-transparent">
      {list.map((m, idx) => {
        const dateLabel = formatReleaseDate(m.primaryReleaseDate) ?? "TBA";
        return (
          <div
            key={m._id}
            className="animate-mystery-card relative space-y-2"
            style={{ animationDelay: `${idx * 70}ms` }}
          >
            {/* Timeline Node */}
            <span
              aria-hidden="true"
              className="absolute -left-[22px] top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-background bg-primary shadow"
            />

            <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-primary">
              <Calendar className="h-3 w-3" />
              <span>{dateLabel}</span>
            </div>

            <MovieCard
              movie={m}
              industryMap={industryMap}
              showDate
              onWatchTrailer={onWatchTrailer}
            />
          </div>
        );
      })}
    </div>
  );
}

export function MysteryReleasesHub({
  movies,
  upcomingMovies,
  releaseBuckets,
  industryMap,
  isLoading,
  onWatchTrailer,
}: MysteryReleasesHubProps) {
  const { thisWeek, nextWeek, festivalBoxes, thisWeekRange, nextWeekRange } =
    useMemo(() => {
      const now = new Date();
      const todayMs = toUtcDayStartMs(now);
      const thisWeekEnd = new Date(todayMs + 7 * MS_PER_DAY);
      const nextWeekStart = new Date(todayMs + 8 * MS_PER_DAY);
      const nextWeekEnd = new Date(todayMs + 14 * MS_PER_DAY);

      const tw: MovieRecord[] = [];
      const nw: MovieRecord[] = [];

      for (const m of movies) {
        if (
          m.globalReleaseStatus === "POSTPONED" ||
          m.globalReleaseStatus === "CANCELLED" ||
          !m.primaryReleaseDate
        ) {
          continue;
        }
        const rel = new Date(m.primaryReleaseDate);
        if (Number.isNaN(rel.getTime())) continue;
        const diffDays = Math.round(
          (toUtcDayStartMs(rel) - todayMs) / MS_PER_DAY
        );
        if (diffDays >= 0 && diffDays <= 7) tw.push(m);
        else if (diffDays >= 8 && diffDays <= 14) nw.push(m);
      }

      const sortAsc = (a: MovieRecord, b: MovieRecord) =>
        new Date(a.primaryReleaseDate).getTime() -
        new Date(b.primaryReleaseDate).getTime();
      tw.sort(sortAsc);
      nw.sort(sortAsc);

      const fBoxes = releaseBuckets
        .filter((b) => b.isActive)
        .map((b) => {
          const startMs = toUtcDayStartMs(new Date(b.startDate));
          const endMs = toUtcDayStartMs(new Date(b.endDate));
          const matched = movies
            .filter((m) => {
              if (m.festivalBucketId === b._id) return true;
              if (!m.primaryReleaseDate) return false;
              const relMs = toUtcDayStartMs(new Date(m.primaryReleaseDate));
              return relMs >= startMs && relMs <= endMs;
            })
            .sort(sortAsc);
          return { bucket: b, movies: matched };
        })
        .filter((x) => x.movies.length > 0);

      return {
        thisWeek: tw,
        nextWeek: nw,
        festivalBoxes: fBoxes,
        thisWeekRange: formatRange(new Date(todayMs), thisWeekEnd),
        nextWeekRange: formatRange(nextWeekStart, nextWeekEnd),
      };
    }, [movies, releaseBuckets]);

  if (
    isLoading ||
    (thisWeek.length === 0 &&
      nextWeek.length === 0 &&
      upcomingMovies.length === 0 &&
      festivalBoxes.length === 0)
  ) {
    return null;
  }

  return (
    <section
      aria-labelledby="mystery-releases-heading"
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="mb-6 space-y-1">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
          <Gift className="h-3.5 w-3.5" />
          <span>Click Any Box to Unbox</span>
        </div>
        <h2 id="mystery-releases-heading" className={TYPOGRAPHY.h2}>
          Weekly, Upcoming &amp; Festival Mystery Drops
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {thisWeek.length > 0 && (
          <MysteryBoxCard
            title="This Week's Releases"
            badgeText="THIS WEEK"
            dateRange={thisWeekRange}
            teaserClues={buildTeaserClues(thisWeek, industryMap)}
            itemCount={thisWeek.length}
            hasClash={detectClash(thisWeek)}
            accentColor="EMERALD"
          >
            <ReleaseTimelineList
              list={thisWeek}
              industryMap={industryMap}
              onWatchTrailer={onWatchTrailer}
            />
          </MysteryBoxCard>
        )}

        {nextWeek.length > 0 && (
          <MysteryBoxCard
            title="Next Week's Releases"
            badgeText="NEXT WEEK"
            dateRange={nextWeekRange}
            teaserClues={buildTeaserClues(nextWeek, industryMap)}
            itemCount={nextWeek.length}
            hasClash={detectClash(nextWeek)}
            accentColor="SKY"
          >
            <ReleaseTimelineList
              list={nextWeek}
              industryMap={industryMap}
              onWatchTrailer={onWatchTrailer}
            />
          </MysteryBoxCard>
        )}

        {upcomingMovies.length > 0 && (
          <MysteryBoxCard
            title="Upcoming Release Timeline"
            badgeText="RELEASE CALENDAR"
            dateRange="Chronological Slate"
            teaserClues={buildTeaserClues(upcomingMovies, industryMap)}
            itemCount={upcomingMovies.length}
            hasClash={detectClash(upcomingMovies)}
            accentColor="VIOLET"
          >
            <ReleaseTimelineList
              list={upcomingMovies}
              industryMap={industryMap}
              onWatchTrailer={onWatchTrailer}
            />
          </MysteryBoxCard>
        )}

        {festivalBoxes.map(({ bucket, movies: bMovies }) => (
          <MysteryBoxCard
            key={bucket._id}
            title={bucket.name}
            badgeText="FESTIVAL SPECIAL"
            dateRange={formatRange(
              new Date(bucket.startDate),
              new Date(bucket.endDate)
            )}
            teaserClues={
              bucket.tagline
                ? `${bucket.tagline} · ${buildTeaserClues(bMovies, industryMap)}`
                : buildTeaserClues(bMovies, industryMap)
            }
            itemCount={bMovies.length}
            hasClash={detectClash(bMovies)}
            accentColor={bucket.accentColor}
          >
            <ReleaseTimelineList
              list={bMovies}
              industryMap={industryMap}
              onWatchTrailer={onWatchTrailer}
            />
          </MysteryBoxCard>
        ))}
      </div>
    </section>
  );
}
