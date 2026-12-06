import mongoose, { Schema, Document, Model, Types } from "mongoose";
import type {
  PublicationStatus,
  GlobalReleaseStatus,
  ProductionType,
} from "@/types";

export interface IMovieDocument extends Document {
  title: string;
  originalTitle?: string | null;
  slug: string;
  tagline?: string | null;
  shortDescription?: string | null;
  synopsis: string;
  runtime: number;
  originCountryId: Types.ObjectId;
  filmIndustryId?: Types.ObjectId | null;
  originalLanguage: string;
  availableLanguages: string[];
  genreIds: Types.ObjectId[];
  productionCompanyIds: Types.ObjectId[];
  productionType: ProductionType;

  // Media URLs (Free tier manual HTTPS links)
  posterUrl?: string | null;
  bannerUrl?: string | null;
  galleryUrls: string[];
  trailerUrl?: string | null;
  teaserUrl?: string | null;

  // Global Fallback & Primary Release Info
  primaryReleaseDate: Date;
  globalReleaseStatus: GlobalReleaseStatus;
  publicationStatus: PublicationStatus;

  // Atomic Rating Aggregates
  ratingSum: number;
  ratingCount: number;
  averageRating: number;

  // SEO
  seoTitle?: string | null;
  seoDescription?: string | null;

  createdAt: Date;
  updatedAt: Date;
}

const MovieSchema = new Schema<IMovieDocument>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    originalTitle: { type: String, default: null, trim: true, maxlength: 200 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    tagline: { type: String, default: null, trim: true, maxlength: 300 },
    shortDescription: { type: String, default: null, trim: true, maxlength: 1000 },
    synopsis: { type: String, required: true, maxlength: 10000 },
    runtime: { type: Number, required: true, min: 1, max: 1440 },
    originCountryId: {
      type: Schema.Types.ObjectId,
      ref: "Country",
      required: true,
    },
    filmIndustryId: {
      type: Schema.Types.ObjectId,
      ref: "FilmIndustry",
      default: null,
    },
    originalLanguage: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      maxlength: 10,
    },
    availableLanguages: {
      type: [String],
      default: [],
    },
    genreIds: {
      type: [{ type: Schema.Types.ObjectId, ref: "MasterData" }],
      required: true,
      validate: {
        validator: (v: Types.ObjectId[]) => Array.isArray(v) && v.length > 0,
        message: "At least one genre is required",
      },
    },
    productionCompanyIds: {
      type: [{ type: Schema.Types.ObjectId, ref: "Company" }],
      default: [],
    },
    productionType: {
      type: String,
      enum: [
        "THEATRICAL",
        "DIGITAL_STREAMING",
        "FESTIVAL_PREMIERE",
        "PHYSICAL_MEDIA",
        "HYBRID",
      ],
      default: "THEATRICAL",
      required: true,
    },

    posterUrl: { type: String, default: null },
    bannerUrl: { type: String, default: null },
    galleryUrls: { type: [String], default: [] },
    trailerUrl: { type: String, default: null },
    teaserUrl: { type: String, default: null },

    primaryReleaseDate: { type: Date, required: true },
    globalReleaseStatus: {
      type: String,
      enum: [
        "PLANNED",
        "UPCOMING",
        "NOW_SHOWING",
        "RELEASED",
        "POSTPONED",
        "CANCELLED",
      ],
      default: "PLANNED",
      required: true,
    },
    publicationStatus: {
      type: String,
      enum: ["DRAFT", "PUBLISHED", "ARCHIVED"],
      default: "DRAFT",
      required: true,
    },

    ratingSum: { type: Number, default: 0, min: 0 },
    ratingCount: { type: Number, default: 0, min: 0 },
    averageRating: { type: Number, default: 0, min: 0, max: 10 },

    seoTitle: { type: String, default: null, maxlength: 100 },
    seoDescription: { type: String, default: null, maxlength: 200 },
  },
  {
    timestamps: true,
    collection: "movies",
  }
);

MovieSchema.index({ title: "text", originalTitle: "text" });
MovieSchema.index({
  publicationStatus: 1,
  globalReleaseStatus: 1,
  primaryReleaseDate: -1,
});
MovieSchema.index({ averageRating: -1, ratingCount: -1 });
MovieSchema.index({ genreIds: 1, publicationStatus: 1 });
MovieSchema.index({ originCountryId: 1, publicationStatus: 1 });

export const MovieModel: Model<IMovieDocument> =
  mongoose.models.Movie || mongoose.model<IMovieDocument>("Movie", MovieSchema);
