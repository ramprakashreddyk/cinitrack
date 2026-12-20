import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";
import type { MovieRecord } from "@/services/client/movie.client";
import type { PaginationMeta, ReviewStatus } from "@/types";

export interface ReviewUserRef {
  _id: string;
  name: string;
  avatarUrl?: string | null;
  email?: string;
}

export interface ReviewRecord {
  _id: string;
  userId: string | ReviewUserRef;
  movieId: string | Pick<MovieRecord, "_id" | "title" | "slug" | "posterUrl">;
  title?: string | null;
  content: string;
  isSpoiler: boolean;
  status: ReviewStatus;
  reportCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewListResult {
  items: ReviewRecord[];
  pagination: PaginationMeta;
}

export interface ReviewComposerInput {
  movieId: string;
  title?: string | null;
  content: string;
  isSpoiler: boolean;
}

export const reviewClient = {
  async listForMovie(
    movieId: string,
    page = 1,
    limit = 20
  ): Promise<ReviewListResult> {
    const res = await fetch(
      `${ENDPOINTS.REVIEWS.BASE}?movieId=${encodeURIComponent(movieId)}&page=${page}&limit=${limit}`,
      { credentials: "include" }
    );
    const parsed = await res.json();
    if (!res.ok || !parsed.success) {
      throw new Error(parsed.message || "Failed to load reviews");
    }
    return {
      items: parsed.data as ReviewRecord[],
      pagination: parsed.pagination as PaginationMeta,
    };
  },

  listForUser(userId: string) {
    return apiRequest<ReviewRecord[]>(ENDPOINTS.REVIEWS.USER_REVIEWS(userId));
  },

  create(payload: ReviewComposerInput) {
    return apiRequest<ReviewRecord>(ENDPOINTS.REVIEWS.BASE, {
      method: "POST",
      body: payload,
    });
  },

  update(
    id: string,
    payload: Partial<Pick<ReviewComposerInput, "title" | "content" | "isSpoiler">>
  ) {
    return apiRequest<ReviewRecord>(ENDPOINTS.REVIEWS.BY_ID(id), {
      method: "PATCH",
      body: payload,
    });
  },

  remove(id: string) {
    return apiRequest<{ deleted: true }>(ENDPOINTS.REVIEWS.BY_ID(id), {
      method: "DELETE",
    });
  },

  report(id: string) {
    return apiRequest<{ _id: string; status: ReviewStatus; reportCount: number }>(
      ENDPOINTS.REVIEWS.REPORT(id),
      { method: "POST" }
    );
  },

  // Admin moderation
  listModeration(status?: ReviewStatus) {
    const url = status
      ? `${ENDPOINTS.ADMIN.REVIEWS}?status=${status}`
      : ENDPOINTS.ADMIN.REVIEWS;
    return apiRequest<ReviewRecord[]>(url);
  },

  moderate(id: string, status: "PUBLISHED" | "REMOVED") {
    return apiRequest<ReviewRecord>(ENDPOINTS.ADMIN.REVIEW_MODERATE(id), {
      method: "PATCH",
      body: { status },
    });
  },
};
