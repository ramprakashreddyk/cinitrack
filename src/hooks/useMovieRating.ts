"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ratingClient, type RatingSummary } from "@/services/client/rating.client";
import { HttpClientError } from "@/lib/http/client";
import { toast } from "@/components/ui/toaster";
import { ROUTES } from "@/config/routes";

const EMPTY_SUMMARY: RatingSummary = {
  averageRating: 0,
  ratingCount: 0,
  distribution: {},
  userRating: null,
};

export function useMovieRating(movieId: string | undefined, isAuthenticated: boolean) {
  const router = useRouter();
  const [summary, setSummary] = useState<RatingSummary>(EMPTY_SUMMARY);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const load = useCallback(
    async (cancelledRef?: { current: boolean }) => {
      if (!movieId) return;
      setIsLoading(true);
      try {
        const res = await ratingClient.getSummary(movieId);
        if (!cancelledRef?.current) setSummary(res);
      } catch {
        if (!cancelledRef?.current) setSummary(EMPTY_SUMMARY);
      } finally {
        if (!cancelledRef?.current) setIsLoading(false);
      }
    },
    [movieId]
  );

  useEffect(() => {
    const cancelledRef = { current: false };
    load(cancelledRef);
    return () => {
      cancelledRef.current = true;
    };
  }, [load]);

  const submitRating = useCallback(
    async (score: number) => {
      if (!movieId) return;
      if (!isAuthenticated) {
        router.push(ROUTES.AUTH.LOGIN_WITH_RETURN(window.location.pathname));
        return;
      }
      setIsSaving(true);
      try {
        const res = await ratingClient.upsert(movieId, score);
        setSummary((prev) => ({
          ...prev,
          averageRating: res.averageRating,
          ratingCount: res.ratingCount,
          userRating: res.score ?? score,
        }));
        await load();
        toast.success("Rating saved");
      } catch (err) {
        toast.error(
          err instanceof HttpClientError ? err.message : "Failed to save rating"
        );
      } finally {
        setIsSaving(false);
      }
    },
    [movieId, isAuthenticated, router, load]
  );

  const removeRating = useCallback(async () => {
    if (!movieId) return;
    setIsSaving(true);
    try {
      const res = await ratingClient.remove(movieId);
      setSummary((prev) => ({
        ...prev,
        averageRating: res.averageRating,
        ratingCount: res.ratingCount,
        userRating: null,
      }));
      await load();
      toast.success("Rating removed");
    } catch (err) {
      toast.error(
        err instanceof HttpClientError ? err.message : "Failed to remove rating"
      );
    } finally {
      setIsSaving(false);
    }
  }, [movieId, load]);

  return { summary, isLoading, isSaving, submitRating, removeRating };
}
