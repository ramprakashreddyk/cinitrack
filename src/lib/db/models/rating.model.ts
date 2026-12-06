import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IRatingDocument extends Document {
  userId: Types.ObjectId;
  movieId: Types.ObjectId;
  score: number;
  createdAt: Date;
  updatedAt: Date;
}

const RatingSchema = new Schema<IRatingDocument>(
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
    score: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
      validate: {
        validator: Number.isInteger,
        message: "Rating score must be an integer between 1 and 10",
      },
    },
  },
  {
    timestamps: true,
    collection: "ratings",
  }
);

// Enforce strictly one rating per user per movie
RatingSchema.index({ userId: 1, movieId: 1 }, { unique: true });
RatingSchema.index({ movieId: 1 });

export const RatingModel: Model<IRatingDocument> =
  mongoose.models.Rating ||
  mongoose.model<IRatingDocument>("Rating", RatingSchema);
