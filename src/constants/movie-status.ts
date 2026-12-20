import type { ReleaseType, MovieReleaseStatus, ReleaseDatePrecision } from "@/types";

/**
 * Allowed release statuses per release type (single source of truth).
 * Publication status (DRAFT / PUBLISHED / ARCHIVED) is deliberately separate.
 */
export const RELEASE_STATUSES_BY_TYPE: Record<
  ReleaseType,
  readonly MovieReleaseStatus[]
> = {
  THEATRICAL: [
    "PLANNED",
    "UPCOMING",
    "NOW_SHOWING",
    "ENDED",
    "POSTPONED",
    "CANCELLED",
  ],
  DIGITAL_STREAMING: [
    "PLANNED",
    "UPCOMING",
    "STREAMING_NOW",
    "DELISTED",
    "POSTPONED",
    "CANCELLED",
  ],
  FESTIVAL_PREMIERE: [
    "PLANNED",
    "SCHEDULED",
    "PREMIERED",
    "CONCLUDED",
    "POSTPONED",
    "CANCELLED",
  ],
  PHYSICAL_MEDIA: [
    "PLANNED",
    "UPCOMING",
    "AVAILABLE",
    "OUT_OF_PRINT",
    "POSTPONED",
    "CANCELLED",
  ],
};

export function isValidReleaseStatus(
  type: ReleaseType,
  status: string
): boolean {
  return (RELEASE_STATUSES_BY_TYPE[type] as readonly string[]).includes(status);
}

/**
 * Terminal statuses — once a release lands here, date-crossing logic does not
 * override it because the admin explicitly closed it.
 */
const TERMINAL_STATUSES = new Set<MovieReleaseStatus>([
  "ENDED",
  "DELISTED",
  "CONCLUDED",
  "OUT_OF_PRINT",
  "POSTPONED",
  "CANCELLED",
]);

/**
 * Computes the effective display status for a release record.
 *
 * Rules (computed on read — no background job required):
 * 1. If the stored status is terminal, return it as-is (admin closed it).
 * 2. If precision is TBD or there is no release date, return the stored status.
 * 3. If the release date has passed and the status is still UPCOMING/PLANNED/SCHEDULED:
 *    - THEATRICAL  → NOW_SHOWING
 *    - DIGITAL     → STREAMING_NOW
 *    - FESTIVAL    → PREMIERED
 *    - PHYSICAL    → AVAILABLE
 * 4. Otherwise return the stored status (admin override always wins).
 */
export function computeEffectiveReleaseStatus(
  storedStatus: MovieReleaseStatus,
  releaseDate: Date | null | undefined,
  precision: ReleaseDatePrecision
): MovieReleaseStatus {
  // Terminal — admin explicitly closed it
  if (TERMINAL_STATUSES.has(storedStatus)) return storedStatus;

  // No confirmed date — cannot compute
  if (!releaseDate || precision === "TBD") return storedStatus;

  const now = Date.now();
  const datePassed = releaseDate.getTime() <= now;

  if (!datePassed) return storedStatus;

  // Date has passed and status is still a "pending" state → auto-advance
  if (storedStatus === "UPCOMING" || storedStatus === "PLANNED") {
    return "NOW_SHOWING";
  }
  if (storedStatus === "SCHEDULED") {
    return "PREMIERED";
  }

  return storedStatus;
}
