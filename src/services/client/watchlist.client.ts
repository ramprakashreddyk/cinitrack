import { ENDPOINTS } from "@/config/endpoints";
import { apiRequest } from "@/lib/http/client";
import type { MovieRecord } from "@/services/client/movie.client";
import type { WatchlistStatus } from "@/types";

export interface WatchlistRecord {
  _id: string;
  userId: string;
  movieId: string | MovieRecord;
  status: WatchlistStatus;
  createdAt: string;
  updatedAt: string;
}

export interface WatchlistStatusResult {
  inWatchlist: boolean;
  status: WatchlistStatus | null;
  item: WatchlistRecord | null;
}

export const watchlistClient = {
  list(status?: WatchlistStatus) {
    const url = status
      ? `${ENDPOINTS.WATCHLIST.BASE}?status=${status}`
      : ENDPOINTS.WATCHLIST.BASE;
    return apiRequest<WatchlistRecord[]>(url);
  },

  check(movieId: string) {
    return apiRequest<WatchlistStatusResult>(ENDPOINTS.WATCHLIST.CHECK(movieId));
  },

  toggle(movieId: string, status?: WatchlistStatus, remove?: boolean) {
    return apiRequest<WatchlistStatusResult>(ENDPOINTS.WATCHLIST.TOGGLE, {
      method: "POST",
      body: { movieId, status, remove },
    });
  },
};
