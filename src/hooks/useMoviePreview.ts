"use client";

import { useState, useEffect, useCallback } from "react";
import {
  movieClient,
  type MovieRecord,
  type MovieCreditRecord,
  type MovieReleaseRecord,
} from "@/services/client/movie.client";
import { HttpClientError } from "@/lib/http/client";
import { toast } from "@/components/ui/toaster";

export function useMoviePreview(movieId: string) {
  const [movie, setMovie] = useState<MovieRecord | null>(null);
  const [credits, setCredits] = useState<MovieCreditRecord[]>([]);
  const [releases, setReleases] = useState<MovieReleaseRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPublishing, setIsPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cancelled = { current: false };

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const [m, c, r] = await Promise.all([
          movieClient.getById(movieId),
          movieClient.listCredits(movieId),
          movieClient.listReleases(movieId),
        ]);
        if (cancelled.current) return;
        setMovie(m);
        setCredits(c);
        setReleases(r);
      } catch (err) {
        if (cancelled.current) return;
        const msg =
          err instanceof HttpClientError
            ? err.message
            : "Failed to load movie preview";
        setError(msg);
      } finally {
        if (!cancelled.current) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled.current = true;
    };
  }, [movieId]);

  const publishNow = useCallback(async () => {
    if (!movie || isPublishing) return;
    setIsPublishing(true);
    try {
      const updated = await movieClient.updateStatus(movie._id, "PUBLISHED");
      setMovie((prev) => (prev ? { ...prev, ...updated } : prev));
      toast.success("Movie published and now visible to guests");
    } catch (err) {
      const msg =
        err instanceof HttpClientError ? err.message : "Failed to publish movie";
      toast.error(msg);
    } finally {
      setIsPublishing(false);
    }
  }, [movie, isPublishing]);

  return {
    movie,
    credits,
    releases,
    isLoading,
    isPublishing,
    error,
    publishNow,
  };
}
