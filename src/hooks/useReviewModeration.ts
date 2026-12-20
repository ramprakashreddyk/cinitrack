"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { reviewClient, type ReviewRecord } from "@/services/client/review.client";
import { HttpClientError } from "@/lib/http/client";
import { toast } from "@/components/ui/toaster";
import type { ReviewStatus } from "@/types";

export type ModerationFilter = "ALL" | ReviewStatus;

export function useReviewModeration() {
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ModerationFilter>("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async (cancelledRef?: { current: boolean }) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await reviewClient.listModeration();
      if (!cancelledRef?.current) setReviews(data);
    } catch (err) {
      if (cancelledRef?.current) return;
      const msg =
        err instanceof HttpClientError ? err.message : "Failed to load reviews";
      setError(msg);
      toast.error(msg);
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

  const stats = useMemo(
    () => ({
      total: reviews.length,
      published: reviews.filter((r) => r.status === "PUBLISHED").length,
      flagged: reviews.filter((r) => r.status === "FLAGGED").length,
      removed: reviews.filter((r) => r.status === "REMOVED").length,
    }),
    [reviews]
  );

  const filteredReviews = useMemo(() => {
    if (filter === "ALL") return reviews;
    return reviews.filter((r) => r.status === filter);
  }, [reviews, filter]);

  const moderate = useCallback(
    async (reviewId: string, status: "PUBLISHED" | "REMOVED") => {
      setBusyId(reviewId);
      try {
        const updated = await reviewClient.moderate(reviewId, status);
        setReviews((prev) =>
          prev.map((r) => (r._id === reviewId ? updated : r))
        );
        toast.success(
          status === "REMOVED" ? "Review removed" : "Review restored"
        );
      } catch (err) {
        toast.error(
          err instanceof HttpClientError ? err.message : "Failed to moderate review"
        );
      } finally {
        setBusyId(null);
      }
    },
    []
  );

  return {
    reviews: filteredReviews,
    stats,
    isLoading,
    error,
    filter,
    setFilter,
    busyId,
    moderate,
    reload: () => load(),
  };
}
