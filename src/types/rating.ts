/**
 * Independent Numerical Movie Ratings (1–10 Stars)
 * Completely decoupled from written reviews
 */

export interface Rating {
  _id: string;
  userId: string; // Foreign key referencing User._id
  movieId: string; // Foreign key referencing Movie._id
  score: number; // Integer between 1 and 10
  createdAt: Date;
  updatedAt: Date;
}
