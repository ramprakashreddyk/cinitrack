"use client";

import Link from "next/link";
import { User, MessageSquareText, Trash2, Film, Bookmark } from "lucide-react";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useUserReviews } from "@/hooks/useUserReviews";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";
import { PublicShell } from "@/components/shared/public-shell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { MovieRecord } from "@/services/client/movie.client";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase() || "CT";
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function AccountView() {
  const { user, isLoading: userLoading } = useCurrentUser();
  const { reviews, isLoading: reviewsLoading, remove } = useUserReviews(user?._id);

  if (userLoading) {
    return (
      <PublicShell>
        <div className="mx-auto w-full max-w-3xl space-y-6 px-5 py-6">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </PublicShell>
    );
  }

  if (!user) return null;

  return (
    <PublicShell>
      <div className="mx-auto w-full max-w-3xl space-y-6 px-5 py-6">
        {/* Profile Card */}
        <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="h-14 w-14 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary via-sky-500 to-cyan-500 font-mono text-lg font-bold text-primary-foreground">
              {getInitials(user.name)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h1 className={cn(TYPOGRAPHY.h3, "truncate text-foreground")}>
              {user.name}
            </h1>
            <p className={cn(TYPOGRAPHY.bodyXs, "truncate")}>{user.email}</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href={ROUTES.PUBLIC.WATCHLIST}>
              <Bookmark className="h-3.5 w-3.5" />
              Watchlist
            </Link>
          </Button>
        </div>

        {/* My Reviews */}
        <section className="space-y-3">
          <h2 className={cn(TYPOGRAPHY.h4, "flex items-center gap-2 text-foreground")}>
            <MessageSquareText className="h-4 w-4" />
            My Reviews ({reviews.length})
          </h2>

          {reviewsLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full rounded-2xl" />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border py-12 text-center">
              <User className="h-8 w-8 text-muted-foreground opacity-40" />
              <p className={TYPOGRAPHY.bodySm}>
                You haven&apos;t written any reviews yet.
              </p>
              <Button asChild size="sm">
                <Link href={ROUTES.PUBLIC.MOVIES}>Browse Movies</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {reviews.map((review) => {
                const movie =
                  typeof review.movieId === "string"
                    ? null
                    : (review.movieId as Pick<
                        MovieRecord,
                        "_id" | "title" | "slug" | "posterUrl"
                      >);
                return (
                  <article
                    key={review._id}
                    className="flex gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
                  >
                    {movie && (
                      <Link
                        href={ROUTES.PUBLIC.MOVIE_DETAILS(movie.slug)}
                        className="shrink-0"
                      >
                        {movie.posterUrl ? (
                          <img
                            src={movie.posterUrl}
                            alt={movie.title}
                            className="h-20 w-14 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="flex h-20 w-14 items-center justify-center rounded-lg bg-muted">
                            <Film className="h-5 w-5 text-muted-foreground opacity-40" />
                          </div>
                        )}
                      </Link>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          {movie && (
                            <Link
                              href={ROUTES.PUBLIC.MOVIE_DETAILS(movie.slug)}
                              className={cn(
                                TYPOGRAPHY.label,
                                "truncate text-foreground hover:text-primary"
                              )}
                            >
                              {movie.title}
                            </Link>
                          )}
                          <p className={TYPOGRAPHY.bodyXs}>
                            {formatDate(review.createdAt)}
                            {review.status !== "PUBLISHED" && (
                              <span className="ml-1.5 rounded-full bg-amber-500/15 px-1.5 py-0.5 text-amber-700 dark:text-amber-300">
                                {review.status}
                              </span>
                            )}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(review._id)}
                          aria-label="Delete review"
                          className="shrink-0 cursor-pointer rounded-full p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {review.title && (
                        <p className={cn(TYPOGRAPHY.bodySm, "mt-1 font-medium text-foreground")}>
                          {review.title}
                        </p>
                      )}
                      <p className={cn(TYPOGRAPHY.bodyXs, "mt-1 line-clamp-2")}>
                        {review.content}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </PublicShell>
  );
}
