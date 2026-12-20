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

/**
 * How precise the release date is.
 * - EXACT    → a confirmed calendar date (e.g. 2026-07-18)
 * - MONTH    → confirmed month but no day (e.g. July 2026)
 * - QUARTER  → confirmed quarter (e.g. Q3 2026)
 * - YEAR     → only the year is confirmed (e.g. 2026)
 * - TBD      → completely unannounced; releaseDate should be omitted
 */
export type ReleaseDatePrecision =
  | "EXACT"
  | "MONTH"
  | "QUARTER"
  | "YEAR"
  | "TBD";

export interface MovieRelease {
  _id: string;
  movieId: string; // Foreign key referencing Movie._id
  countryId: string; // Foreign key referencing Country._id
  releaseType: ReleaseType;
  releaseStatus: MovieReleaseStatus;
  /**
   * The release date. Optional when precision is TBD.
   * When precision is MONTH/QUARTER/YEAR this is a representative date
   * (e.g. first day of the month/quarter/year) used only for sorting.
   */
  releaseDate?: Date | null;
  /**
   * How precise the release date is. Defaults to EXACT for backward
   * compatibility with existing records that have a confirmed date.
   */
  releaseDatePrecision: ReleaseDatePrecision;
  /**
   * Human-readable release window shown in the UI when precision is not EXACT
   * (e.g. "Q3 2026", "Summer 2026", "Christmas 2026").
   * Ignored when precision is EXACT.
   */
  expectedReleaseWindow?: string | null;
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
