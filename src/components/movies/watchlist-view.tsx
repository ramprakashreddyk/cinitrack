"use client";

import Link from "next/link";
import { Bookmark, Eye, Trash2, Film, RefreshCw } from "lucide-react";
import { useWatchlistPage, type WatchlistFilter } from "@/hooks/useWatchlistPage";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";
import { PublicShell } from "@/components/shared/public-shell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { MovieRecord } from "@/services/client/movie.client";

export function WatchlistView() {
  const {
    items,
    stats,
    isLoading,
    error,
    filter,
    setFilter,
    busyId,
    updateStatus,
    removeItem,
    reload,
  } = useWatchlistPage();

  const filters: { key: WatchlistFilter; label: string; count: number }[] = [
    { key: "ALL", label: "All", count: stats.total },
    { key: "PLAN_TO_WATCH", label: "Plan to Watch", count: stats.planToWatch },
    { key: "WATCHED", label: "Watched", count: stats.watched },
  ];

  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-5xl space-y-6 px-5 py-6">
        <div>
          <h1 className={cn(TYPOGRAPHY.h2, "flex items-center gap-2 text-foreground")}>
            <Bookmark className="h-6 w-6 text-primary" />
            My Watchlist
          </h1>
          <p className={cn(TYPOGRAPHY.bodySm, "mt-1")}>
            Films you&apos;re planning to watch, and what you&apos;ve already seen.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={cn(
                TYPOGRAPHY.meta,
                "cursor-pointer rounded-full px-3.5 py-1.5 transition-colors",
                filter === f.key
                  ? "bg-foreground text-background"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              )}
            >
              {f.label} ({f.count})
            </button>
          ))}
        </div>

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

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[2/3] w-full rounded-2xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-16 text-center">
            <Film className="h-10 w-10 text-muted-foreground opacity-40" />
            <p className={TYPOGRAPHY.bodySm}>
              Nothing here yet — add films from the catalog or movie pages.
            </p>
            <Button asChild size="sm">
              <Link href={ROUTES.PUBLIC.MOVIES}>Browse Movies</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {items.map((item) => {
              const movie =
                typeof item.movieId === "string" ? null : (item.movieId as MovieRecord);
              if (!movie) return null;
              const busy = busyId === movie._id;

              return (
                <div
                  key={item._id}
                  className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
                >
                  <Link href={ROUTES.PUBLIC.MOVIE_DETAILS(movie.slug)}>
                    {movie.posterUrl ? (
                      <img
                        src={movie.posterUrl}
                        alt={movie.title}
                        className="aspect-[2/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex aspect-[2/3] w-full items-center justify-center bg-muted">
                        <Film className="h-8 w-8 text-muted-foreground opacity-40" />
                      </div>
                    )}
                  </Link>

                  <div className="p-2.5">
                    <Link href={ROUTES.PUBLIC.MOVIE_DETAILS(movie.slug)}>
                      <h3 className={cn(TYPOGRAPHY.label, "truncate text-foreground")}>
                        {movie.title}
                      </h3>
                    </Link>
                    <div className="mt-2 flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          updateStatus(
                            movie._id,
                            item.status === "WATCHED" ? "PLAN_TO_WATCH" : "WATCHED"
                          )
                        }
                        className={cn(
                          "flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-full py-1 text-xs font-medium transition-colors disabled:opacity-50",
                          item.status === "WATCHED"
                            ? "bg-primary/15 text-primary"
                            : "bg-secondary text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <Eye className="h-3 w-3" />
                        {item.status === "WATCHED" ? "Watched" : "Mark Watched"}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => removeItem(movie._id)}
                        aria-label="Remove from watchlist"
                        className="cursor-pointer rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </PublicShell>
  );
}
