export function formatCrore(value: number | null | undefined): string {
  if (value == null) return "—";
  return `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })} Cr`;
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function toDateInputValue(date: Date | string): string {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

import type { MovieVerdict } from "@/lib/db/models/movie.model";

export const VERDICT_META: Record<
  MovieVerdict,
  {
    label: string;
    className: string;
    cardClassName: string;
    barClassName: string;
    isSuccess: boolean;
  }
> = {
  blockbuster: {
    label: "Blockbuster",
    className: "border-emerald-300 bg-emerald-100/80 text-emerald-900",
    cardClassName: "border-emerald-300/90 bg-linear-to-b from-emerald-50/60 to-white",
    barClassName: "from-emerald-400 via-emerald-500 to-teal-500",
    isSuccess: true,
  },
  "super-hit": {
    label: "Super Hit",
    className: "border-teal-300 bg-teal-100/70 text-teal-900",
    cardClassName: "border-teal-300/80 bg-linear-to-b from-teal-50/50 to-white",
    barClassName: "from-teal-400 via-teal-500 to-cyan-500",
    isSuccess: true,
  },
  hit: {
    label: "Hit",
    className: "border-green-300 bg-green-50 text-green-800",
    cardClassName: "border-green-200 bg-linear-to-b from-green-50/40 to-white",
    barClassName: "from-green-400 via-emerald-500 to-green-600",
    isSuccess: true,
  },
  average: {
    label: "Average",
    className: "border-amber-300 bg-amber-50 text-amber-800",
    cardClassName: "border-amber-200 bg-linear-to-b from-amber-50/45 to-white",
    barClassName: "from-amber-400 via-orange-400 to-amber-500",
    isSuccess: false,
  },
  flop: {
    label: "Flop",
    className: "border-rose-300 bg-rose-50 text-rose-800",
    cardClassName: "border-rose-200 bg-linear-to-b from-rose-50/45 to-white",
    barClassName: "from-rose-400 via-red-500 to-rose-600",
    isSuccess: false,
  },
};

export function getResolvedVerdictKey(
  target: number | null,
  achieved: number | null,
  manualVerdict?: MovieVerdict | null,
  isInRun = false
): MovieVerdict | null {
  if (manualVerdict && manualVerdict in VERDICT_META) {
    return manualVerdict;
  }
  if (target == null || target <= 0 || achieved == null) return null;
  const ratio = (achieved / target) * 100;
  if (ratio >= 150) return "blockbuster";
  if (ratio >= 120) return "super-hit";
  if (ratio >= 100) return "hit";
  if (isInRun) return null;
  if (ratio >= 60) return "average";
  return "flop";
}

export function getVerdictBadge(
  target: number | null,
  achieved: number | null,
  manualVerdict?: MovieVerdict | null,
  isInRun = false
): { label: string; className: string } | null {
  const key = getResolvedVerdictKey(target, achieved, manualVerdict, isInRun);
  if (!key) return null;
  const meta = VERDICT_META[key];
  return { label: meta.label, className: meta.className };
}

export function moviesToCsvRows(
  movies: {
    title: string;
    releaseDate: Date;
    language: string | null;
    director: string;
    actor: string;
    actress: string;
    productionHouse: string;
    targetCollection: number | null;
    achievedCollection: number | null;
    verdict: MovieVerdict | null;
  }[]
) {
  return movies.map((m) => {
    const badge = getVerdictBadge(
      m.targetCollection,
      m.achievedCollection,
      m.verdict
    );
    return {
      title: m.title,
      releaseDate: toDateInputValue(m.releaseDate),
      language: m.language ?? "",
      director: m.director,
      actor: m.actor,
      actress: m.actress,
      productionHouse: m.productionHouse,
      targetCr: m.targetCollection != null ? String(m.targetCollection) : "",
      achievedCr: m.achievedCollection != null ? String(m.achievedCollection) : "",
      verdict: badge?.label ?? "",
    };
  });
}
