"use client";

import { useState, useEffect, useCallback } from "react";
import { reviewClient, type ReviewRecord } from "@/services/client/review.client";
import { HttpClientError } from "@/lib/http/client";
import { toast } from "@/components/ui/toaster";

export function useUserReviews(userId: string | undefined) {
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (cancelledRef?: { current: boolean }) => {
      if (!userId) return;
      setIsLoading(true);
      setError(null);
      try {
        const data = await reviewClient.listForUser(userId);
        if (!cancelledRef?.current) setReviews(data);
      } catch (err) {
        if (cancelledRef?.current) return;
        const msg =
          err instanceof HttpClientError ? err.message : "Failed to load reviews";
        setError(msg);
      } finally {
        if (!cancelledRef?.current) setIsLoading(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    const cancelledRef = { current: false };
    load(cancelledRef);
    return () => {
      cancelledRef.current = true;
    };
  }, [load]);

  const remove = useCallback(
    async (reviewId: string) => {
      try {
        await reviewClient.remove(reviewId);
        setReviews((prev) => prev.filter((r) => r._id !== reviewId));
        toast.success("Review deleted");
      } catch (err) {
        toast.error(
          err instanceof HttpClientError ? err.message : "Failed to delete review"
        );
      }
    },
    []
  );

  return { reviews, isLoading, error, remove, reload: () => load() };
}
