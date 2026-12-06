import mongoose, { Schema, Document, Model, Types } from "mongoose";
import type { MovieDepartment } from "@/types";

export interface IMovieCreditDocument extends Document {
  movieId: Types.ObjectId;
  personId: Types.ObjectId;
  department: MovieDepartment;
  role: string;
  characterName?: string | null;
  billingOrder: number;
  isLead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MovieCreditSchema = new Schema<IMovieCreditDocument>(
  {
    movieId: {
      type: Schema.Types.ObjectId,
      ref: "Movie",
      required: true,
    },
    personId: {
      type: Schema.Types.ObjectId,
      ref: "Person",
      required: true,
    },
    department: {
      type: String,
      enum: [
        "DIRECTING",
        "WRITING",
        "PRODUCTION",
        "ACTING",
        "CAMERA",
        "EDITING",
        "MUSIC",
        "CREW",
      ],
      required: true,
    },
    role: { type: String, required: true, trim: true, maxlength: 100 },
    characterName: { type: String, default: null, trim: true, maxlength: 150 },
    billingOrder: { type: Number, default: 0, min: 0, required: true },
    isLead: { type: Boolean, default: false, required: true },
  },
  {
    timestamps: true,
    collection: "movie_credits",
  }
);

MovieCreditSchema.index({ movieId: 1, billingOrder: 1 });
MovieCreditSchema.index({ personId: 1 });

export const MovieCreditModel: Model<IMovieCreditDocument> =
  mongoose.models.MovieCredit ||
  mongoose.model<IMovieCreditDocument>("MovieCredit", MovieCreditSchema);
