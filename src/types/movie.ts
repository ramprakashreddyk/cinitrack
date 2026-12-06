/**
 * Core Movie Domain Types
 */

export type PublicationStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type GlobalReleaseStatus =
  | "PLANNED"
  | "UPCOMING"
  | "NOW_SHOWING"
  | "RELEASED"
  | "POSTPONED"
  | "CANCELLED";

export type ProductionType =
  | "THEATRICAL"
  | "DIGITAL_STREAMING"
  | "FESTIVAL_PREMIERE"
  | "PHYSICAL_MEDIA"
  | "HYBRID";

export interface MovieRatingMetrics {
  ratingSum: number;
  ratingCount: number;
  averageRating: number; // Stored as decimal e.g. 8.4
}

export interface Movie {
  _id: string;
  title: string;
  originalTitle?: string | null;
  slug: string;
  tagline?: string | null;
  shortDescription?: string | null;
  synopsis: string;
  runtime: number; // In minutes
  originCountryId: string; // Foreign key referencing Country._id
  filmIndustryId?: string | null; // Foreign key referencing FilmIndustry._id
  originalLanguage: string; // Language code e.g. "en", "hi", "ko", "ja"
  availableLanguages: string[]; // Array of audio/subtitle language codes
  genreIds: string[]; // Foreign keys referencing MasterDataItem._id (type GENRE)
  productionType: ProductionType;

  // Media URLs (Free tier manual HTTPS links)
  posterUrl?: string | null; // 2:3 vertical poster
  bannerUrl?: string | null; // 16:9 landscape backdrop
  galleryUrls: string[]; // Array of manual image URLs
  trailerUrl?: string | null; // YouTube / Vimeo embed URL
  teaserUrl?: string | null;

  // Global Fallback & Primary Release Info
  primaryReleaseDate: Date; // Primary release date used for default catalog sorting
  globalReleaseStatus: GlobalReleaseStatus; // Global release status fallback
  publicationStatus: PublicationStatus; // Editorial status (DRAFT, PUBLISHED, ARCHIVED)

  // Atomic Rating Metrics
  ratingSum: number;
  ratingCount: number;
  averageRating: number;

  // SEO & Metadata
  seoTitle?: string | null;
  seoDescription?: string | null;

  createdAt: Date;
  updatedAt: Date;
}
