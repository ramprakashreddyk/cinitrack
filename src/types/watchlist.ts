/**
 * Personal User Watchlist
 */

export type WatchlistStatus = "PLAN_TO_WATCH" | "WATCHED";

export interface Watchlist {
  _id: string;
  userId: string; // Foreign key referencing User._id
  movieId: string; // Foreign key referencing Movie._id
  status: WatchlistStatus;
  createdAt: Date;
  updatedAt: Date;
}
