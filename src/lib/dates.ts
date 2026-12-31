export const RELEASE_WINDOW_DAYS = 20;

export type MovieReleaseStatus = "now-showing" | "upcoming" | "released";

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function startOfWeek(date: Date): Date {
  const d = startOfDay(date);
  const day = d.getDay(); // 0 = Sunday ... 6 = Saturday
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/**
 * Returns the date boundaries for the 20-day Now Showing window:
 * - Upcoming: releaseDate >= tomorrowStart
 * - Now Showing: nowShowingStart <= releaseDate < tomorrowStart (release day through day 20)
 * - Released: releaseDate < nowShowingStart (moved automatically after 20 days)
 */
export function getReleaseWindowBounds(referenceDate: Date = new Date()) {
  const todayStart = startOfDay(referenceDate);
  const tomorrowStart = addDays(todayStart, 1);
  const nowShowingStart = addDays(todayStart, -(RELEASE_WINDOW_DAYS - 1));
  return { todayStart, tomorrowStart, nowShowingStart };
}

export function getMovieReleaseStatus(
  releaseDate: Date,
  referenceDate: Date = new Date()
): { status: MovieReleaseStatus; dayNumber: number | null } {
  const { tomorrowStart, nowShowingStart } = getReleaseWindowBounds(referenceDate);
  const releaseTime = releaseDate.getTime();

  if (releaseTime >= tomorrowStart.getTime()) {
    return { status: "upcoming", dayNumber: null };
  }

  if (releaseTime >= nowShowingStart.getTime()) {
    const releaseDay = Date.UTC(
      releaseDate.getUTCFullYear(),
      releaseDate.getUTCMonth(),
      releaseDate.getUTCDate()
    );
    const refDay = Date.UTC(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      referenceDate.getDate()
    );
    const diffDays = Math.floor((refDay - releaseDay) / (1000 * 60 * 60 * 24));
    const dayNumber = Math.min(Math.max(diffDays + 1, 1), RELEASE_WINDOW_DAYS);
    return { status: "now-showing", dayNumber };
  }

  return { status: "released", dayNumber: null };
}

export function getMonthKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function getCurrentMonthKey(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function formatMonthLabel(monthKey: string): string {
  const match = /^(\d{4})-(\d{2})$/.exec(monthKey);
  if (!match) return monthKey;
  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  return new Date(Date.UTC(year, monthIndex, 1)).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Returns 1-indexed theatrical day number relative to releaseDate (Day 1 = releaseDate).
 * Returns null if entryDate is before releaseDate.
 */
export function getDayNumberFromRelease(
  releaseDate: Date,
  entryDate: Date
): number | null {
  const relUtc = Date.UTC(
    releaseDate.getUTCFullYear(),
    releaseDate.getUTCMonth(),
    releaseDate.getUTCDate()
  );
  const entUtc = Date.UTC(
    entryDate.getUTCFullYear(),
    entryDate.getUTCMonth(),
    entryDate.getUTCDate()
  );
  const diffDays = Math.round((entUtc - relUtc) / (1000 * 60 * 60 * 24));
  return diffDays >= 0 ? diffDays + 1 : null;
}

export function getFestivalWindow(date: Date): {
  label: string;
  badgeClass: string;
} | null {
  const month = date.getUTCMonth() + 1; // 1..12
  const day = date.getUTCDate();

  if (month === 1 && day >= 10 && day <= 17) {
    return {
      label: "Sankranthi / Pongal",
      badgeClass: "border-amber-300 bg-amber-50 text-amber-800",
    };
  }
  if (month === 1 && day >= 23 && day <= 28) {
    return {
      label: "Republic Day Weekend",
      badgeClass: "border-orange-300 bg-orange-50 text-orange-800",
    };
  }
  if ((month === 4 && day >= 15) || month === 5) {
    return {
      label: "Summer Holiday",
      badgeClass: "border-yellow-300 bg-yellow-50 text-yellow-800",
    };
  }
  if (month === 8 && day >= 12 && day <= 18) {
    return {
      label: "Independence Day",
      badgeClass: "border-emerald-300 bg-emerald-50 text-emerald-800",
    };
  }
  if (month === 10 && day >= 10 && day <= 25) {
    return {
      label: "Dussehra Window",
      badgeClass: "border-rose-300 bg-rose-50 text-rose-800",
    };
  }
  if ((month === 10 && day >= 28) || (month === 11 && day <= 15)) {
    return {
      label: "Diwali Window",
      badgeClass: "border-fuchsia-300 bg-fuchsia-50 text-fuchsia-800",
    };
  }
  if ((month === 12 && day >= 20) || (month === 1 && day <= 2)) {
    return {
      label: "Christmas / New Year",
      badgeClass: "border-indigo-300 bg-indigo-50 text-indigo-800",
    };
  }
  return null;
}
