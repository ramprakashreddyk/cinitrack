"use client";

import { useState, useEffect, useCallback } from "react";
import { catalogClient } from "@/services/client/catalog.client";
import type { MovieRecord } from "@/services/client/movie.client";

export type CollectionScope = "CURRENT_YEAR" | "ALL_TIME" | "WORLDWIDE" | "INDIA";

export function useTopCollections(limit = 6, indiaCountryId?: string) {
  const [scope, setScope] = useState<CollectionScope>("CURRENT_YEAR");
  const [movies, setMovies] = useState<MovieRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (targetScope: CollectionScope, cancelledRef?: { current: boolean }) => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await catalogClient.query({
          sort: "collection",
          limit,
          year:
            targetScope === "CURRENT_YEAR"
              ? new Date().getUTCFullYear()
              : undefined,
          countryId: targetScope === "INDIA" ? indiaCountryId : undefined,
        });
        if (!cancelledRef?.current) {
          let items = res.items;
          if (targetScope === "INDIA" && !indiaCountryId) {
            items = items.filter((m) => {
              const code =
                m.originCountryId && typeof m.originCountryId === "object"
                  ? m.originCountryId.code
                  : "";
              return (
                code?.toUpperCase() === "IN" ||
                m.currency?.toUpperCase() === "INR"
              );
            });
          }
          setMovies(items);
        }
      } catch {
        if (!cancelledRef?.current) {
          setMovies([]);
          setError("Failed to load top collections");
        }
      } finally {
        if (!cancelledRef?.current) setIsLoading(false);
      }
    },
    [limit, indiaCountryId]
  );

  useEffect(() => {
    const cancelledRef = { current: false };
    load(scope, cancelledRef);
    return () => {
      cancelledRef.current = true;
    };
  }, [scope, load]);

  return { movies, scope, setScope, isLoading, error };
}
