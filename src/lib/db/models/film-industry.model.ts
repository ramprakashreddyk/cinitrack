import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IFilmIndustryDocument extends Document {
  name: string;
  countryId: Types.ObjectId;
  description?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const FilmIndustrySchema = new Schema<IFilmIndustryDocument>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 100,
    },
    countryId: {
      type: Schema.Types.ObjectId,
      ref: "Country",
      required: true,
    },
    description: { type: String, default: null, maxlength: 500 },
    isActive: { type: Boolean, default: true, required: true },
  },
  {
    timestamps: true,
    collection: "film_industries",
  }
);

FilmIndustrySchema.index({ countryId: 1, isActive: 1 });

export const FilmIndustryModel: Model<IFilmIndustryDocument> =
  mongoose.models.FilmIndustry ||
  mongoose.model<IFilmIndustryDocument>("FilmIndustry", FilmIndustrySchema);
