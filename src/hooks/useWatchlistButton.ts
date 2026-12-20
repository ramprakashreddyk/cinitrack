"use client";

import { useState, useEffect, useCallback } from "react";
import { watchlistClient } from "@/services/client/watchlist.client";
import { HttpClientError } from "@/lib/http/client";
import { toast } from "@/components/ui/toaster";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/config/routes";
import type { WatchlistStatus } from "@/types";

export function useWatchlistButton(
  movieId: string | undefined,
  isAuthenticated: boolean
) {
  const router = useRouter();
  const [status, setStatus] = useState<WatchlistStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!movieId || !isAuthenticated) {
      setIsLoading(false);
      return;
    }
    const cancelled = { current: false };
    (async () => {
      setIsLoading(true);
      try {
        const res = await watchlistClient.check(movieId);
        if (!cancelled.current) setStatus(res.status);
      } catch {
        if (!cancelled.current) setStatus(null);
      } finally {
        if (!cancelled.current) setIsLoading(false);
      }
    })();
    return () => {
      cancelled.current = true;
    };
  }, [movieId, isAuthenticated]);

  const setWatchStatus = useCallback(
    async (next: WatchlistStatus) => {
      if (!movieId) return;
      if (!isAuthenticated) {
        router.push(ROUTES.AUTH.LOGIN_WITH_RETURN(window.location.pathname));
        return;
      }
      setIsSaving(true);
      try {
        const res = await watchlistClient.toggle(movieId, next);
        setStatus(res.status);
        toast.success(
          next === "WATCHED" ? "Marked as watched" : "Added to watchlist"
        );
      } catch (err) {
        toast.error(
          err instanceof HttpClientError ? err.message : "Failed to update watchlist"
        );
      } finally {
        setIsSaving(false);
      }
    },
    [movieId, isAuthenticated, router]
  );

  const remove = useCallback(async () => {
    if (!movieId) return;
    setIsSaving(true);
    try {
      await watchlistClient.toggle(movieId, undefined, true);
      setStatus(null);
      toast.success("Removed from watchlist");
    } catch (err) {
      toast.error(
        err instanceof HttpClientError ? err.message : "Failed to update watchlist"
      );
    } finally {
      setIsSaving(false);
    }
  }, [movieId]);

  return { status, isLoading, isSaving, setWatchStatus, remove };
}
