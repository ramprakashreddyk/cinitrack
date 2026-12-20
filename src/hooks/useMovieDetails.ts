"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  movieDetailsClient,
  type MovieDetailsPayload,
} from "@/services/client/movie-details.client";
import { HttpClientError } from "@/lib/http/client";

export function useMovieDetails(slug: string) {
  const [data, setData] = useState<MovieDetailsPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const load = useCallback(
    async (cancelledRef?: { current: boolean }) => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await movieDetailsClient.getBySlug(slug);
        if (cancelledRef?.current) return;
        setData(res);
      } catch (err) {
        if (cancelledRef?.current) return;
        setError(
          err instanceof HttpClientError
            ? err.message
            : "Failed to load movie details"
        );
      } finally {
        if (!cancelledRef?.current) setIsLoading(false);
      }
    },
    [slug]
  );

  useEffect(() => {
    const cancelledRef = { current: false };
    load(cancelledRef);
    return () => {
      cancelledRef.current = true;
    };
  }, [load]);

  const directors = useMemo(
    () =>
      (data?.credits ?? []).filter((c) => c.department === "DIRECTING"),
    [data?.credits]
  );

  const musicDirectors = useMemo(
    () => (data?.credits ?? []).filter((c) => c.department === "MUSIC"),
    [data?.credits]
  );

  const otherCredits = useMemo(
    () =>
      (data?.credits ?? []).filter(
        (c) => c.department !== "DIRECTING" && c.department !== "MUSIC"
      ),
    [data?.credits]
  );

  return {
    movie: data?.movie ?? null,
    credits: data?.credits ?? [],
    releases: data?.releases ?? [],
    similarMovies: data?.similarMovies ?? [],
    directors,
    musicDirectors,
    otherCredits,
    isLoading,
    error,
    trailerOpen,
    setTrailerOpen,
    lightboxImage,
    setLightboxImage,
    reload: () => load(),
  };
}
