import { Schema, model, models, type HydratedDocument, type Types } from "mongoose";

export interface DailyCollectionEntry {
  _id: Types.ObjectId;
  date: Date;
  amount: number;
}

export interface MovieAttributes {
  title: string;
  actorId: Types.ObjectId | null;
  actressId: Types.ObjectId | null;
  directorId: Types.ObjectId | null;
  productionHouseId: Types.ObjectId | null;
  releaseDate: Date;
  targetCollection: number | null;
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

const movieSchema = new Schema<MovieAttributes>(
  {
    title: { type: String, required: true, trim: true },
    actorId: { type: Schema.Types.ObjectId, ref: "BoxOfficePerson", default: null },
    actressId: { type: Schema.Types.ObjectId, ref: "BoxOfficePerson", default: null },
    directorId: { type: Schema.Types.ObjectId, ref: "BoxOfficePerson", default: null },
    productionHouseId: {
      type: Schema.Types.ObjectId,
      ref: "BoxOfficeProductionHouse",
      default: null,
    },
    releaseDate: { type: Date, required: true },
    targetCollection: { type: Number, min: 0, default: null },
    dailyCollections: { type: [dailyCollectionSchema], default: [] },
  },
  { timestamps: true }
);

movieSchema.index({ releaseDate: 1 });

export const MovieModel =
  models.BoxOfficeMovie ||
  model<MovieAttributes>("BoxOfficeMovie", movieSchema, "boxoffice_movies");
