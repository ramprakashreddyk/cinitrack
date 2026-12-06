import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IBannerDocument extends Document {
  title: string;
  subtitle?: string | null;
  desktopImageUrl: string;
  mobileImageUrl?: string | null;
  movieId?: Types.ObjectId | null;
  ctaLabel?: string | null;
  ctaLink?: string | null;
  displayOrder: number;
  isActive: boolean;
  startDate?: Date | null;
  endDate?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const BannerSchema = new Schema<IBannerDocument>(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    subtitle: { type: String, default: null, trim: true, maxlength: 250 },
    desktopImageUrl: { type: String, required: true },
    mobileImageUrl: { type: String, default: null },
    movieId: {
      type: Schema.Types.ObjectId,
      ref: "Movie",
      default: null,
    },
    ctaLabel: { type: String, default: null, trim: true, maxlength: 50 },
    ctaLink: { type: String, default: null },
    displayOrder: { type: Number, default: 0, required: true },
    isActive: { type: Boolean, default: true, required: true },
    startDate: { type: Date, default: null },
    endDate: { type: Date, default: null },
  },
  {
    timestamps: true,
    collection: "banners",
  }
);

BannerSchema.index({ isActive: 1, displayOrder: 1 });

export const BannerModel: Model<IBannerDocument> =
  mongoose.models.Banner ||
  mongoose.model<IBannerDocument>("Banner", BannerSchema);
