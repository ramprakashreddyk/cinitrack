import mongoose, { Schema, Document, Model, Types } from "mongoose";
import type { ReleaseType, MovieReleaseStatus, ReleaseDatePrecision } from "@/types";

export interface IMovieReleaseDocument extends Document {
  movieId: Types.ObjectId;
  countryId: Types.ObjectId;
  releaseType: ReleaseType;
  releaseStatus: MovieReleaseStatus;
  releaseDate?: Date | null;
  releaseDatePrecision: ReleaseDatePrecision;
  expectedReleaseWindow?: string | null;
  certification?: string | null;
  distributorId?: Types.ObjectId | null;
  streamingPlatform?: string | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const VALID_RELEASE_STATUSES = [
  "PLANNED",
  "UPCOMING",
  "NOW_SHOWING",
  "ENDED",
  "STREAMING_NOW",
  "DELISTED",
  "SCHEDULED",
  "PREMIERED",
  "CONCLUDED",
  "AVAILABLE",
  "OUT_OF_PRINT",
  "POSTPONED",
  "CANCELLED",
];

const MovieReleaseSchema = new Schema<IMovieReleaseDocument>(
  {
    movieId: {
      type: Schema.Types.ObjectId,
      ref: "Movie",
      required: true,
    },
    countryId: {
      type: Schema.Types.ObjectId,
      ref: "Country",
      required: true,
    },
    releaseType: {
      type: String,
      enum: [
        "THEATRICAL",
        "DIGITAL_STREAMING",
        "FESTIVAL_PREMIERE",
        "PHYSICAL_MEDIA",
      ],
      required: true,
    },
    releaseStatus: {
      type: String,
      enum: VALID_RELEASE_STATUSES,
      required: true,
    },
    // Optional — omitted when precision is TBD
    releaseDate: { type: Date, default: null },
    releaseDatePrecision: {
      type: String,
      enum: ["EXACT", "MONTH", "QUARTER", "YEAR", "TBD"],
      default: "EXACT",
      required: true,
    },
    expectedReleaseWindow: {
      type: String,
      default: null,
      trim: true,
      maxlength: 100,
    },
    certification: { type: String, default: null, trim: true, maxlength: 30 },
    distributorId: {
      type: Schema.Types.ObjectId,
      ref: "Company",
      default: null,
    },
    streamingPlatform: { type: String, default: null, trim: true, maxlength: 100 },
    notes: { type: String, default: null, trim: true, maxlength: 500 },
  },
  {
    timestamps: true,
    collection: "movie_releases",
  }
);

// Prevent duplicate release records for the same movie, country, and release type
MovieReleaseSchema.index(
  { movieId: 1, countryId: 1, releaseType: 1 },
  { unique: true }
);
// Optimize region-aware catalog queries
MovieReleaseSchema.index({ countryId: 1, releaseStatus: 1, releaseDate: 1 });

export const MovieReleaseModel: Model<IMovieReleaseDocument> =
  mongoose.models.MovieRelease ||
  mongoose.model<IMovieReleaseDocument>("MovieRelease", MovieReleaseSchema);
