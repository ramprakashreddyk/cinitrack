"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ROUTES } from "@/config/routes";
import type {
  AnnouncementMovieRef,
  AnnouncementRecord,
} from "@/services/client/announcement.client";
import { Skeleton } from "@/components/ui/skeleton";

interface LatestAnnouncementsProps {
  announcements: AnnouncementRecord[];
  isLoading?: boolean;
}

const TYPE_META: Record<
  string,
  { label: string; bg: string; color: string }
> = {
  GENERAL: {
    label: "Breaking",
    bg: "var(--tint-coral)",
    color: "var(--accent-coral)",
  },
  POSTER: {
    label: "First Look",
    bg: "var(--tint-coral)",
    color: "var(--accent-coral)",
  },
  TRAILER: {
    label: "Trailer",
    bg: "var(--tint-indigo)",
    color: "var(--accent-indigo)",
  },
  CAST_UPDATE: {
    label: "Casting",
    bg: "var(--tint-violet)",
    color: "var(--accent-violet)",
  },
  RELEASE_UPDATE: {
    label: "Release Date",
    bg: "var(--tint-jade)",
    color: "var(--accent-jade)",
  },
  AWARD: {
    label: "Awards",
    bg: "var(--tint-blue)",
    color: "var(--accent-blue)",
  },
  TITLE_CHANGE: {
    label: "Title Reveal",
    bg: "var(--tint-indigo)",
    color: "var(--accent-indigo)",
  },
  CREW_UPDATE: {
    label: "Crew Update",
    bg: "var(--tint-violet)",
    color: "var(--accent-violet)",
  },
};

function getDirectorName(
  director?: string | { _id: string; name: string } | null
): string | null {
  if (!director) return null;
  return typeof director === "string" ? director : director.name;
}

function getLinkedMovie(
  movieId?: string | AnnouncementMovieRef | null
): AnnouncementMovieRef | null {
  if (movieId && typeof movieId === "object" && "slug" in movieId) {
    return movieId;
  }
  return null;
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function LatestAnnouncements({
  announcements,
  isLoading,
}: LatestAnnouncementsProps) {
  if (isLoading) {
    return (
      <section className="flex flex-col gap-7">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <Skeleton className="h-72 rounded-2xl lg:col-span-7" />
          <Skeleton className="h-72 rounded-2xl lg:col-span-5" />
        </div>
      </section>
    );
  }

  if (announcements.length === 0) return null;

  const [lead, ...rest] = announcements;
  const leadMovie = getLinkedMovie(lead.movieId);
  const leadMeta = TYPE_META[lead.type] ?? TYPE_META.GENERAL;
  const leadHref = leadMovie
    ? ROUTES.PUBLIC.MOVIE_DETAILS(leadMovie.slug)
    : lead.externalLink || ROUTES.PUBLIC.MOVIES;
  const compactItems = rest.slice(0, 4);

  return (
    <section className="flex flex-col gap-7">
      <div className="flex items-end justify-between gap-4">
        <div>
          <span
            className="font-mono text-xs uppercase tracking-widest"
            style={{ color: "var(--accent-coral)" }}
          >
            03 / Editorial Dispatch
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-foreground sm:text-4xl">
            Cinema Headlines
          </h2>
        </div>
        <Link
          href={ROUTES.PUBLIC.MOVIES}
          className="font-sans text-sm font-semibold hover:underline"
          style={{ color: "var(--accent-indigo)" }}
        >
          All Headlines →
        </Link>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Featured Story (Left 7 cols) */}
        <article
          className="surface-panel relative flex flex-col justify-between gap-6 overflow-hidden rounded-2xl p-7 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg sm:p-9 lg:col-span-7"
          style={{
            background:
              "linear-gradient(135deg, var(--tint-coral), var(--bg-surface) 45%)",
          }}
        >
          <span
            className="absolute inset-y-0 left-0 w-1"
            style={{ backgroundColor: leadMeta.color }}
          />
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-semibold uppercase"
                style={{ backgroundColor: leadMeta.bg, color: leadMeta.color }}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse" />
                {leadMeta.label}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {formatDate(lead.publishedAt || lead.createdAt)}
              </span>
            </div>

            <h3 className="font-display text-2xl font-bold leading-tight text-foreground sm:text-4xl">
              {lead.headline}
            </h3>

            {lead.body && (
              <p className="font-sans text-base leading-relaxed text-muted-foreground line-clamp-3">
                {lead.body}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-5">
            {leadMovie ? (
              <Link
                href={ROUTES.PUBLIC.MOVIE_DETAILS(leadMovie.slug)}
                className="font-mono text-xs font-semibold text-foreground hover:underline"
              >
                Linked: {leadMovie.title}
              </Link>
            ) : (
              <span className="font-mono text-xs text-muted-foreground">
                {getDirectorName(lead.director)
                  ? `Dir. ${getDirectorName(lead.director)}`
                  : "Cinema Dispatch"}
              </span>
            )}

            <Link
              href={leadHref}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-sans text-xs font-semibold text-white transition-opacity hover:opacity-95"
              style={{ backgroundColor: "var(--accent-indigo)" }}
            >
              <span>View Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </article>

        {/* Compact Dispatch Feed (Right 5 cols) */}
        {compactItems.length > 0 && (
          <div className="flex flex-col divide-y divide-hairline border-hairline lg:col-span-5">
            {compactItems.map((item) => {
              const linked = getLinkedMovie(item.movieId);
              const meta = TYPE_META[item.type] ?? TYPE_META.GENERAL;
              const href = linked
                ? ROUTES.PUBLIC.MOVIE_DETAILS(linked.slug)
                : item.externalLink || ROUTES.PUBLIC.MOVIES;

              return (
                <article
                  key={item._id}
                  className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <div className="mb-1 flex items-center gap-2">
                      <span
                        className="rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold"
                        style={{ backgroundColor: meta.bg, color: meta.color }}
                      >
                        {meta.label}
                      </span>
                      <span className="font-mono text-xs text-muted-foreground">
                        {formatDate(item.publishedAt || item.createdAt)}
                      </span>
                    </div>
                    <h4 className="truncate font-sans text-sm font-semibold text-foreground">
                      {item.headline}
                    </h4>
                    <span className="font-mono text-xs text-muted-foreground">
                      {linked?.title ||
                        getDirectorName(item.director) ||
                        "Studio Update"}
                    </span>
                  </div>

                  <Link
                    href={href}
                    className="shrink-0 font-mono text-xs font-semibold hover:underline"
                    style={{ color: "var(--accent-indigo)" }}
                  >
                    Read →
                  </Link>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
