import mongoose, { Schema, Document, Model, Types } from "mongoose";
import type { AnnouncementType } from "@/types";

export interface IMovieAnnouncementDocument extends Document {
  movieId?: Types.ObjectId | null;
  type: AnnouncementType;
  headline: string;
  body?: string | null;
  imageUrl?: string | null;
  externalLink?: string | null;
  isPublished: boolean;
  publishedAt?: Date | null;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const MovieAnnouncementSchema = new Schema<IMovieAnnouncementDocument>(
  {
    movieId: {
      type: Schema.Types.ObjectId,
      ref: "Movie",
      default: null,
    },
    type: {
      type: String,
      enum: [
        "GENERAL",
        "CAST_UPDATE",
        "RELEASE_UPDATE",
        "TRAILER",
        "POSTER",
        "TITLE_CHANGE",
        "CREW_UPDATE",
        "AWARD",
      ],
      default: "GENERAL",
      required: true,
    },
    headline: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    body: { type: String, default: null, trim: true, maxlength: 5000 },
    imageUrl: { type: String, default: null },
    externalLink: { type: String, default: null },
    isPublished: { type: Boolean, default: false },
    publishedAt: { type: Date, default: null },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    collection: "movie_announcements",
  }
);

// Fetch all announcements for a movie, newest first
MovieAnnouncementSchema.index({ movieId: 1, publishedAt: -1 });
// Global latest-announcements feed for the homepage
MovieAnnouncementSchema.index({ isPublished: 1, publishedAt: -1 });

if (
  mongoose.models.MovieAnnouncement &&
  mongoose.models.MovieAnnouncement.schema.path("movieId")?.isRequired
) {
  mongoose.deleteModel("MovieAnnouncement");
}

export const MovieAnnouncementModel: Model<IMovieAnnouncementDocument> =
  mongoose.models.MovieAnnouncement ||
  mongoose.model<IMovieAnnouncementDocument>(
    "MovieAnnouncement",
    MovieAnnouncementSchema
  );
