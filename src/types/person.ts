/**
 * People & Talent Directory Types
 */

export type PersonProfession =
  | "ACTOR"
  | "ACTRESS"
  | "DIRECTOR"
  | "PRODUCER"
  | "WRITER"
  | "CINEMATOGRAPHER"
  | "EDITOR"
  | "MUSIC_DIRECTOR"
  | "CREW";

export interface PersonSocialLinks {
  twitter?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  imdb?: string | null;
  website?: string | null;
}

export interface Person {
  _id: string;
  name: string;
  originalName?: string | null;
  biography?: string | null;
  dateOfBirth?: Date | null;
  dateOfDeath?: Date | null;
  countryId: string; // Foreign key referencing Country._id
  professions: PersonProfession[];
  profileImageUrl?: string | null; // Manual HTTPS image URL
  socialLinks?: PersonSocialLinks;
  createdAt: Date;
  updatedAt: Date;
}
