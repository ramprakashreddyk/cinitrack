/**
 * Film Industry Types (Distinct from Country, linked via countryId)
 * Examples: Hollywood (US), Bollywood (IN), Tollywood (IN), Nollywood (NG), Chungmuro (KR)
 */

export interface FilmIndustry {
  _id: string;
  name: string; // e.g. "Tollywood", "Bollywood", "Hollywood", "Nollywood"
  countryId: string; // Foreign key referencing Country._id
  description?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
