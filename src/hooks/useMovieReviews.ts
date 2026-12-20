"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  reviewClient,
  type ReviewRecord,
} from "@/services/client/review.client";
import { HttpClientError } from "@/lib/http/client";
import { toast } from "@/components/ui/toaster";
import { ROUTES } from "@/config/routes";
import type { PaginationMeta } from "@/types";

export interface ReviewComposerValues {
  title: string;
  content: string;
  isSpoiler: boolean;
}

const INITIAL_VALUES: ReviewComposerValues = {
  title: "",
  content: "",
  isSpoiler: false,
};

export function useMovieReviews(
  movieId: string | undefined,
  isAuthenticated: boolean,
  currentUserId?: string
) {
  const router = useRouter();
  const [items, setItems] = useState<ReviewRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [values, setValues] = useState<ReviewComposerValues>(INITIAL_VALUES);
  const [editingId, setEditingId] = useState<string | null>(null);

  const load = useCallback(
    async (targetPage = 1, cancelledRef?: { current: boolean }) => {
      if (!movieId) return;
      setIsLoading(true);
      try {
        const res = await reviewClient.listForMovie(movieId, targetPage);
        if (cancelledRef?.current) return;
        setItems(res.items);
        setPagination(res.pagination);
        setPage(targetPage);
      } catch (err) {
        if (cancelledRef?.current) return;
        toast.error(
          err instanceof HttpClientError ? err.message : "Failed to load reviews"
        );
      } finally {
        if (!cancelledRef?.current) setIsLoading(false);
      }
    },
    [movieId]
  );

  useEffect(() => {
    const cancelledRef = { current: false };
    load(1, cancelledRef);
    return () => {
      cancelledRef.current = true;
    };
  }, [load]);

  const myReview = currentUserId
    ? items.find((r) => {
        const uid = typeof r.userId === "string" ? r.userId : r.userId._id;
        return uid === currentUserId;
      })
    : undefined;

  const startEdit = useCallback((review: ReviewRecord) => {
    setEditingId(review._id);
    setValues({
      title: review.title ?? "",
      content: review.content,
      isSpoiler: review.isSpoiler,
    });
  }, []);

  const cancelEdit = useCallback(() => {
    setEditingId(null);
    setValues(INITIAL_VALUES);
  }, []);

  const setField = useCallback(
    <K extends keyof ReviewComposerValues>(
      field: K,
      value: ReviewComposerValues[K]
    ) => {
      setValues((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const submit = useCallback(async () => {
    if (!movieId) return;
    if (!isAuthenticated) {
      router.push(ROUTES.AUTH.LOGIN_WITH_RETURN(window.location.pathname));
      return;
    }
    if (values.content.trim().length < 10) {
      toast.error("Review must be at least 10 characters");
      return;
    }
    setIsSubmitting(true);
    try {
      if (editingId) {
        await reviewClient.update(editingId, {
          title: values.title.trim() || null,
          content: values.content.trim(),
          isSpoiler: values.isSpoiler,
        });
        toast.success("Review updated");
      } else {
        await reviewClient.create({
          movieId,
          title: values.title.trim() || null,
          content: values.content.trim(),
          isSpoiler: values.isSpoiler,
        });
        toast.success("Review submitted");
      }
      setValues(INITIAL_VALUES);
      setEditingId(null);
      await load(1);
    } catch (err) {
      toast.error(
        err instanceof HttpClientError ? err.message : "Failed to submit review"
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [movieId, isAuthenticated, router, values, editingId, load]);

  const remove = useCallback(
    async (reviewId: string) => {
      try {
        await reviewClient.remove(reviewId);
        toast.success("Review deleted");
        await load(page);
      } catch (err) {
        toast.error(
          err instanceof HttpClientError ? err.message : "Failed to delete review"
        );
      }
    },
    [load, page]
  );

  const report = useCallback(async (reviewId: string) => {
    if (!isAuthenticated) {
      router.push(ROUTES.AUTH.LOGIN_WITH_RETURN(window.location.pathname));
      return;
    }
    try {
      await reviewClient.report(reviewId);
      toast.success("Review reported — thank you for the feedback");
    } catch (err) {
      toast.error(
        err instanceof HttpClientError ? err.message : "Failed to report review"
      );
    }
  }, [isAuthenticated, router]);

  return {
    items,
    pagination,
    page,
    isLoading,
    isSubmitting,
    values,
    editingId,
    myReview,
    setField,
    startEdit,
    cancelEdit,
    submit,
    remove,
    report,
    goToPage: (p: number) => load(p),
  };
}
