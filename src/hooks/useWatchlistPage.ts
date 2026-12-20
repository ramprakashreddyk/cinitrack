"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  watchlistClient,
  type WatchlistRecord,
} from "@/services/client/watchlist.client";
import { HttpClientError } from "@/lib/http/client";
import { toast } from "@/components/ui/toaster";
import type { WatchlistStatus } from "@/types";

export type WatchlistFilter = "ALL" | WatchlistStatus;

export function useWatchlistPage() {
  const [items, setItems] = useState<WatchlistRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<WatchlistFilter>("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (cancelledRef?: { current: boolean }) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await watchlistClient.list();
      if (cancelledRef?.current) return;
      setItems(data);
    } catch (err) {
      if (cancelledRef?.current) return;
      const msg =
        err instanceof HttpClientError ? err.message : "Failed to load watchlist";
      setError(msg);
    } finally {
      if (!cancelledRef?.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const cancelledRef = { current: false };
    load(cancelledRef);
    return () => {
      cancelledRef.current = true;
    };
  }, [load]);

  const filteredItems = useMemo(() => {
    if (filter === "ALL") return items;
    return items.filter((i) => i.status === filter);
  }, [items, filter]);

  const stats = useMemo(
    () => ({
      total: items.length,
      planToWatch: items.filter((i) => i.status === "PLAN_TO_WATCH").length,
      watched: items.filter((i) => i.status === "WATCHED").length,
    }),
    [items]
  );

  const updateStatus = useCallback(
    async (movieId: string, status: WatchlistStatus) => {
      setBusyId(movieId);
      try {
        await watchlistClient.toggle(movieId, status);
        setItems((prev) =>
          prev.map((i) =>
            (typeof i.movieId === "string" ? i.movieId : i.movieId._id) ===
            movieId
              ? { ...i, status }
              : i
          )
        );
      } catch (err) {
        toast.error(
          err instanceof HttpClientError ? err.message : "Failed to update"
        );
      } finally {
        setBusyId(null);
      }
    },
    []
  );

  const removeItem = useCallback(async (movieId: string) => {
    setBusyId(movieId);
    try {
      await watchlistClient.toggle(movieId, undefined, true);
      setItems((prev) =>
        prev.filter(
          (i) =>
            (typeof i.movieId === "string" ? i.movieId : i.movieId._id) !==
            movieId
        )
      );
      toast.success("Removed from watchlist");
    } catch (err) {
      toast.error(
        err instanceof HttpClientError ? err.message : "Failed to remove"
      );
    } finally {
      setBusyId(null);
    }
  }, []);

  return {
    items: filteredItems,
    stats,
    isLoading,
    error,
    filter,
    setFilter,
    busyId,
    updateStatus,
    removeItem,
    reload: () => load(),
  };
}
