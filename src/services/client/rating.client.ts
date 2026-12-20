import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";

export interface RatingSummary {
  averageRating: number;
  ratingCount: number;
  distribution: Record<number, number>;
  userRating: number | null;
}

export interface RatingMutationResult {
  score?: number;
  deleted?: true;
  ratingSum: number;
  ratingCount: number;
  averageRating: number;
}

export const ratingClient = {
  getSummary(movieId: string) {
    return apiRequest<RatingSummary>(ENDPOINTS.RATINGS.BY_MOVIE(movieId));
  },

  upsert(movieId: string, score: number) {
    return apiRequest<RatingMutationResult>(ENDPOINTS.RATINGS.BASE, {
      method: "POST",
      body: { movieId, score },
    });
  },

  remove(movieId: string) {
    return apiRequest<RatingMutationResult>(
      `${ENDPOINTS.RATINGS.BASE}?movieId=${encodeURIComponent(movieId)}`,
      { method: "DELETE" }
    );
  },
};
