import mongoose, { Schema, Document, Model, Types } from "mongoose";
import type { CompanyType } from "@/types";

export interface ICompanyDocument extends Document {
  name: string;
  type: CompanyType;
  countryId: Types.ObjectId;
  foundedYear?: number | null;
  description?: string | null;
  websiteUrl?: string | null;
  logoUrl?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CompanySchema = new Schema<ICompanyDocument>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 150,
    },
    type: {
      type: String,
      enum: ["PRODUCTION", "DISTRIBUTION", "BOTH"],
      required: true,
    },
    countryId: {
      type: Schema.Types.ObjectId,
      ref: "Country",
      required: true,
    },
    foundedYear: { type: Number, default: null },
    description: { type: String, default: null, maxlength: 5000 },
    websiteUrl: { type: String, default: null },
    logoUrl: { type: String, default: null },
    isActive: { type: Boolean, default: true, required: true },
  },
  {
    timestamps: true,
    collection: "companies",
  }
);

CompanySchema.index({ type: 1, countryId: 1, isActive: 1 });

export const CompanyModel: Model<ICompanyDocument> =
  mongoose.models.Company ||
  mongoose.model<ICompanyDocument>("Company", CompanySchema);
