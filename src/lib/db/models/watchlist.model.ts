import mongoose, { Schema, Document, Model, Types } from "mongoose";
import type { WatchlistStatus } from "@/types";

export interface IWatchlistDocument extends Document {
  userId: Types.ObjectId;
  movieId: Types.ObjectId;
  status: WatchlistStatus;
  createdAt: Date;
  updatedAt: Date;
}

const WatchlistSchema = new Schema<IWatchlistDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    movieId: {
      type: Schema.Types.ObjectId,
      ref: "Movie",
      required: true,
    },
    status: {
      type: String,
      enum: ["PLAN_TO_WATCH", "WATCHED"],
      default: "PLAN_TO_WATCH",
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "watchlists",
  }
);

// Prevent duplicate watchlist entries per user per movie
WatchlistSchema.index({ userId: 1, movieId: 1 }, { unique: true });
WatchlistSchema.index({ userId: 1, status: 1 });

export const WatchlistModel: Model<IWatchlistDocument> =
  mongoose.models.Watchlist ||
  mongoose.model<IWatchlistDocument>("Watchlist", WatchlistSchema);
