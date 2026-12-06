/**
 * Country-Specific Movie Release Events
 * Distinct release events per movie, territory, and distribution medium
 */

export type ReleaseType =
  | "THEATRICAL"
  | "DIGITAL_STREAMING"
  | "FESTIVAL_PREMIERE"
  | "PHYSICAL_MEDIA";

export type TheatricalReleaseStatus =
  | "PLANNED"
  | "UPCOMING"
  | "NOW_SHOWING"
  | "ENDED"
  | "POSTPONED"
  | "CANCELLED";

export type DigitalReleaseStatus =
  | "PLANNED"
  | "UPCOMING"
  | "STREAMING_NOW"
  | "DELISTED"
  | "POSTPONED"
  | "CANCELLED";

export type FestivalReleaseStatus =
  | "PLANNED"
  | "SCHEDULED"
  | "PREMIERED"
  | "CONCLUDED"
  | "POSTPONED"
  | "CANCELLED";

export type PhysicalReleaseStatus =
  | "PLANNED"
  | "UPCOMING"
  | "AVAILABLE"
  | "OUT_OF_PRINT"
  | "POSTPONED"
  | "CANCELLED";

export type MovieReleaseStatus =
  | TheatricalReleaseStatus
  | DigitalReleaseStatus
  | FestivalReleaseStatus
  | PhysicalReleaseStatus;

export interface MovieRelease {
  _id: string;
  movieId: string; // Foreign key referencing Movie._id
  countryId: string; // Foreign key referencing Country._id
  releaseType: ReleaseType;
  releaseStatus: MovieReleaseStatus;
  releaseDate: Date;
  certification?: string | null; // Local age rating e.g. "PG-13", "15", "U/A 16+"
  distributorId?: string | null; // Foreign key referencing Company._id
  streamingPlatform?: string | null; // Optional OTT platform name if digital e.g. "Netflix"
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Filter mapping category for public discovery
 */
export type DiscoveryReleaseCategory =
  | "ALL"
  | "NOW_SHOWING"
  | "UPCOMING"
  | "RELEASED";
