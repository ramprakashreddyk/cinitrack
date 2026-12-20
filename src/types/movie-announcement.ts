/**
 * Per-movie news & announcement feed
 * Used for upcoming movie updates, cast reveals, trailer drops, etc.
 */

export type AnnouncementType =
  | "GENERAL"
  | "CAST_UPDATE"
  | "RELEASE_UPDATE"
  | "TRAILER"
  | "POSTER"
  | "TITLE_CHANGE"
  | "CREW_UPDATE"
  | "AWARD";

export interface MovieAnnouncement {
  _id: string;
  movieId: string; // Foreign key referencing Movie._id
  type: AnnouncementType;
  headline: string;
  body?: string | null;
  imageUrl?: string | null;
  externalLink?: string | null;
  isPublished: boolean;
  publishedAt?: Date | null;
  createdBy: string; // Foreign key referencing User._id (admin)
  createdAt: Date;
  updatedAt: Date;
}
