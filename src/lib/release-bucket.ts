import type { GlobalReleaseStatus } from "@/types";

export const NOW_SHOWING_WINDOW_DAYS = 10;
export const RECENTLY_RELEASED_WINDOW_DAYS = 45;

export type EffectiveReleaseBucket =
  | "UPCOMING"
  | "NOW_SHOWING"
  | "RECENTLY_RELEASED"
  | "OLD"
  | "POSTPONED"
  | "CANCELLED";

const MS_PER_DAY = 86_400_000;

function toUtcDayStartMs(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/**
 * Derives the live release bucket from `primaryReleaseDate` and `globalReleaseStatus`:
 * - Explicit `POSTPONED` / `CANCELLED` statuses are preserved.
 * - Future release dates (`daysSinceRelease < 0`) -> `UPCOMING`
 * - First 10 days from release (`0 <= daysSinceRelease <= 10`) -> `NOW_SHOWING`
 * - Days 11–45 after release -> `RECENTLY_RELEASED`
 * - Older than 45 days -> `OLD`
 */
export function getEffectiveReleaseBucket(
  primaryReleaseDate?: string | Date | null,
  globalReleaseStatus?: GlobalReleaseStatus | string | null,
  referenceDate: Date = new Date()
): EffectiveReleaseBucket {
  if (globalReleaseStatus === "POSTPONED") return "POSTPONED";
  if (globalReleaseStatus === "CANCELLED") return "CANCELLED";

  if (!primaryReleaseDate) {
    if (globalReleaseStatus === "NOW_SHOWING") return "NOW_SHOWING";
    if (globalReleaseStatus === "RELEASED") return "RECENTLY_RELEASED";
    return "UPCOMING";
  }

  const parsed =
    primaryReleaseDate instanceof Date
      ? primaryReleaseDate
      : new Date(primaryReleaseDate);

  if (Number.isNaN(parsed.getTime())) {
    if (globalReleaseStatus === "NOW_SHOWING") return "NOW_SHOWING";
    if (globalReleaseStatus === "RELEASED") return "RECENTLY_RELEASED";
    return "UPCOMING";
  }

  const todayMs = toUtcDayStartMs(referenceDate);
  const releaseMs = toUtcDayStartMs(parsed);
  const daysSinceRelease = Math.floor((todayMs - releaseMs) / MS_PER_DAY);

  if (daysSinceRelease < 0) return "UPCOMING";
  if (daysSinceRelease <= NOW_SHOWING_WINDOW_DAYS) return "NOW_SHOWING";
  if (daysSinceRelease <= RECENTLY_RELEASED_WINDOW_DAYS) {
    return "RECENTLY_RELEASED";
  }
  return "OLD";
}
