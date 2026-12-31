import { Schema, model, models, type HydratedDocument, type Types } from "mongoose";
import {
  MOVIE_LANGUAGES,
  MOVIE_VERDICTS,
  type MovieLanguage,
  type MovieVerdict,
} from "@/lib/movie-constants";

export {
  MOVIE_LANGUAGES,
  MOVIE_VERDICTS,
  type MovieLanguage,
  type MovieVerdict,
};

export interface DailyCollectionEntry {
  _id: Types.ObjectId;
  date: Date;
  amount: number;
}

export interface OttProviderEntry {
  name: string;
  logoUrl: string | null;
  type: "stream" | "rent" | "buy";
}

export interface FamilyVotes {
  mustWatch: number;
  good: number;
  waitOtt: number;
}

export interface FamilyWatchStatus {
  watched: number;
  planning: number;
}

export interface MovieAttributes {
  title: string;
  actorId: Types.ObjectId | null;
  actressId: Types.ObjectId | null;
  directorId: Types.ObjectId | null;
  musicDirectorId?: Types.ObjectId | null;
  productionHouseId: Types.ObjectId | null;
  releaseDate: Date;
  targetCollection: number | null;
  verdict: MovieVerdict | null;
  language: MovieLanguage | null;
  tmdbId?: number | null;
  posterUrl?: string | null;
  backdropUrl?: string | null;
  trailerKey?: string | null;
  overview?: string | null;
  tagline?: string | null;
  runtime?: number | null;
  genres?: string[];
  certification?: string | null;
  tmdbRating?: number | null;
  ottProviders?: OttProviderEntry[];
  familyVotes?: FamilyVotes;
  familyStatus?: FamilyWatchStatus;
  dailyCollections: DailyCollectionEntry[];
}

export type MovieDocument = HydratedDocument<MovieAttributes>;

const dailyCollectionSchema = new Schema<DailyCollectionEntry>(
  {
    date: { type: Date, required: true },
    amount: { type: Number, required: true, min: 0 },
  },
  { _id: true }
);

const ottProviderSchema = new Schema<OttProviderEntry>(
  {
    name: { type: String, required: true, trim: true },
    logoUrl: { type: String, default: null },
    type: { type: String, enum: ["stream", "rent", "buy"], default: "stream" },
  },
  { _id: false }
);

const movieSchema = new Schema<MovieAttributes>(
  {
    title: { type: String, required: true, trim: true },
    actorId: { type: Schema.Types.ObjectId, ref: "BoxOfficePerson", default: null },
    actressId: { type: Schema.Types.ObjectId, ref: "BoxOfficePerson", default: null },
    directorId: { type: Schema.Types.ObjectId, ref: "BoxOfficePerson", default: null },
    musicDirectorId: {
      type: Schema.Types.ObjectId,
      ref: "BoxOfficePerson",
      default: null,
    },
    productionHouseId: {
      type: Schema.Types.ObjectId,
      ref: "BoxOfficeProductionHouse",
      default: null,
    },
    releaseDate: { type: Date, required: true },
    targetCollection: { type: Number, min: 0, default: null },
    verdict: { type: String, enum: MOVIE_VERDICTS, default: null },
    language: { type: String, enum: MOVIE_LANGUAGES, default: null },
    tmdbId: { type: Number, default: null },
    posterUrl: { type: String, default: null },
    backdropUrl: { type: String, default: null },
    trailerKey: { type: String, default: null },
    overview: { type: String, default: null },
    tagline: { type: String, default: null },
    runtime: { type: Number, default: null },
    genres: { type: [String], default: [] },
    certification: { type: String, default: null },
    tmdbRating: { type: Number, default: null },
    ottProviders: { type: [ottProviderSchema], default: [] },
    familyVotes: {
      mustWatch: { type: Number, default: 0 },
      good: { type: Number, default: 0 },
      waitOtt: { type: Number, default: 0 },
    },
    familyStatus: {
      watched: { type: Number, default: 0 },
      planning: { type: Number, default: 0 },
    },
    dailyCollections: { type: [dailyCollectionSchema], default: [] },
  },
  { timestamps: true }
);

movieSchema.index({ releaseDate: 1 });
movieSchema.index({ directorId: 1 });
movieSchema.index({ tmdbId: 1 }, { sparse: true });

if (
  models.BoxOfficeMovie &&
  (!models.BoxOfficeMovie.schema.path("verdict") ||
    !models.BoxOfficeMovie.schema.path("language") ||
    !models.BoxOfficeMovie.schema.path("posterUrl") ||
    !models.BoxOfficeMovie.schema.path("familyVotes") ||
    !models.BoxOfficeMovie.schema.path("familyStatus"))
) {
  delete models.BoxOfficeMovie;
}

export const MovieModel =
  models.BoxOfficeMovie ||
  model<MovieAttributes>("BoxOfficeMovie", movieSchema, "boxoffice_movies");
