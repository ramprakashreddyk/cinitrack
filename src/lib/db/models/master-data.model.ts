import mongoose, { Schema, Document, Model, Types } from "mongoose";
import type { MasterDataType } from "@/types";

export interface IMasterDataDocument extends Document {
  type: MasterDataType;
  code: string;
  name: string;
  description?: string | null;
  countryId?: Types.ObjectId | null;
  isActive: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const MasterDataSchema = new Schema<IMasterDataDocument>(
  {
    type: {
      type: String,
      enum: ["GENRE", "LANGUAGE", "CERTIFICATION", "PRODUCTION_TYPE"],
      required: true,
    },
    code: { type: String, required: true, lowercase: true, trim: true, maxlength: 50 },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, default: null, maxlength: 500 },
    countryId: {
      type: Schema.Types.ObjectId,
      ref: "Country",
      default: null,
    },
    isActive: { type: Boolean, default: true, required: true },
    displayOrder: { type: Number, default: 0, required: true },
  },
  {
    timestamps: true,
    collection: "master_data",
  }
);

MasterDataSchema.index({ type: 1, code: 1 }, { unique: true });
MasterDataSchema.index({ type: 1, isActive: 1, displayOrder: 1 });

export const MasterDataModel: Model<IMasterDataDocument> =
  mongoose.models.MasterData ||
  mongoose.model<IMasterDataDocument>("MasterData", MasterDataSchema);
