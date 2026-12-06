import mongoose, { Schema, Document, Model } from "mongoose";

export interface ICountryDocument extends Document {
  code: string;
  name: string;
  continent: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CountrySchema = new Schema<ICountryDocument>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      minlength: 2,
      maxlength: 2,
    },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    continent: { type: String, required: true, trim: true, maxlength: 50 },
    isActive: { type: Boolean, default: true, required: true },
  },
  {
    timestamps: true,
    collection: "countries",
  }
);

CountrySchema.index({ isActive: 1, name: 1 });

export const CountryModel: Model<ICountryDocument> =
  mongoose.models.Country ||
  mongoose.model<ICountryDocument>("Country", CountrySchema);
