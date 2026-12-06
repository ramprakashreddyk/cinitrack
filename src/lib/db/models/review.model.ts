import mongoose, { Schema, Document, Model, Types } from "mongoose";
import type { ReviewStatus } from "@/types";

export interface IReviewDocument extends Document {
  userId: Types.ObjectId;
  movieId: Types.ObjectId;
  title?: string | null;
  content: string;
  isSpoiler: boolean;
  status: ReviewStatus;
  reportCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReviewDocument>(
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
    title: { type: String, default: null, trim: true, maxlength: 150 },
    content: { type: String, required: true, trim: true, maxlength: 5000 },
    isSpoiler: { type: Boolean, default: false, required: true },
    status: {
      type: String,
      enum: ["PUBLISHED", "FLAGGED", "REMOVED"],
      default: "PUBLISHED",
      required: true,
    },
    reportCount: { type: Number, default: 0, min: 0, required: true },
  },
  {
    timestamps: true,
    collection: "reviews",
  }
);

ReviewSchema.index({ movieId: 1, status: 1, createdAt: -1 });
ReviewSchema.index({ userId: 1, createdAt: -1 });
ReviewSchema.index({ status: 1, reportCount: -1 });

export const ReviewModel: Model<IReviewDocument> =
  mongoose.models.Review ||
  mongoose.model<IReviewDocument>("Review", ReviewSchema);
