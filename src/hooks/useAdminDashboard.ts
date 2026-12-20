"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  analyticsClient,
  type AdminDashboardMetrics,
} from "@/services/client/analytics.client";
import { HttpClientError } from "@/lib/http/client";
import { toast } from "@/components/ui/toaster";

export type RecentMovieFilter = "ALL" | "PUBLISHED" | "DRAFT" | "NOW_SHOWING";

export function useAdminDashboard() {
  const [metrics, setMetrics] = useState<AdminDashboardMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [movieFilter, setMovieFilter] = useState<RecentMovieFilter>("ALL");

  const loadMetrics = useCallback(async (cancelledRef?: { current: boolean }) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await analyticsClient.getMetrics();
      if (cancelledRef?.current) return;
      setMetrics(data);
    } catch (err) {
      if (cancelledRef?.current) return;
      const msg =
        err instanceof HttpClientError
          ? err.message
          : "Failed to load dashboard metrics";
      setError(msg);
      toast.error(msg);
    } finally {
      if (!cancelledRef?.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const cancelledRef = { current: false };
    loadMetrics(cancelledRef);
    return () => {
      cancelledRef.current = true;
    };
  }, [loadMetrics]);

  const filteredRecentMovies = useMemo(() => {
    const list = metrics?.recentMovies ?? [];
    if (movieFilter === "ALL") return list;
    if (movieFilter === "PUBLISHED") {
      return list.filter((m) => m.publicationStatus === "PUBLISHED");
    }
    if (movieFilter === "DRAFT") {
      return list.filter((m) => m.publicationStatus === "DRAFT");
    }
    return list.filter((m) => m.globalReleaseStatus === "NOW_SHOWING");
  }, [metrics?.recentMovies, movieFilter]);

  return {
    metrics,
    filteredRecentMovies,
    isLoading,
    error,
    movieFilter,
    setMovieFilter,
    reload: () => loadMetrics(),
  };
}
