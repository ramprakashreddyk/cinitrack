import mongoose, { Schema, Document, Model } from "mongoose";

export type BucketAccentColor =
  | "AMBER"
  | "EMERALD"
  | "SKY"
  | "VIOLET"
  | "ROSE";

export interface IReleaseBucketDocument extends Document {
  name: string;
  slug: string;
  tagline?: string | null;
  startDate: Date;
  endDate: Date;
  accentColor: BucketAccentColor;
  isActive: boolean;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const ReleaseBucketSchema = new Schema<IReleaseBucketDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    tagline: { type: String, default: null, trim: true, maxlength: 200 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    accentColor: {
      type: String,
      enum: ["AMBER", "EMERALD", "SKY", "VIOLET", "ROSE"],
      default: "AMBER",
    },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    collection: "release_buckets",
  }
);

ReleaseBucketSchema.index({ isActive: 1, displayOrder: 1, startDate: 1 });

export const ReleaseBucketModel: Model<IReleaseBucketDocument> =
  mongoose.models.ReleaseBucket ||
  mongoose.model<IReleaseBucketDocument>("ReleaseBucket", ReleaseBucketSchema);
