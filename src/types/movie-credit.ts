/**
 * Relational Bridge between Movies and People (Credits & Cast)
 */

export type MovieDepartment =
  | "DIRECTING"
  | "WRITING"
  | "PRODUCTION"
  | "ACTING"
  | "CAMERA"
  | "EDITING"
  | "MUSIC"
  | "CREW";

export interface MovieCredit {
  _id: string;
  movieId: string; // Foreign key referencing Movie._id
  personId: string; // Foreign key referencing Person._id
  department: MovieDepartment;
  role: string; // Specific role e.g. "Director", "Lead Actor", "Screenplay", "Original Score"
  characterName?: string | null; // For cast members e.g. "Dr. Cooper", "Oppenheimer"
  billingOrder: number; // Sequence index for ordering cast/crew
  isLead?: boolean;
  createdAt: Date;
  updatedAt: Date;
}
