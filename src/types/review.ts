/**
 * Independent Written Movie Commentary & Reviews
 * Independent from Rating; supports community reporting & admin moderation
 */

export type ReviewStatus = "PUBLISHED" | "FLAGGED" | "REMOVED";

export interface Review {
  _id: string;
  userId: string; // Foreign key referencing User._id
  movieId: string; // Foreign key referencing Movie._id
  title?: string | null;
  content: string;
  isSpoiler: boolean;
  status: ReviewStatus;
  reportCount: number;
  createdAt: Date;
  updatedAt: Date;
}
