"use client";

import { Landmark, TrendingUp, TrendingDown } from "lucide-react";
import { TYPOGRAPHY } from "@/constants/typography";
import { getVerdictStyle } from "@/lib/box-office-verdict";
import { formatCompactCurrency } from "@/lib/currency-input";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { BoxOfficeVerdict } from "@/types";

export function BoxOfficeCard({
  budget,
  grossCollection,
  currency,
  boxOfficeVerdict,
}: {
  budget?: number | null;
  grossCollection?: number | null;
  currency?: string | null;
  boxOfficeVerdict?: BoxOfficeVerdict | null;
}) {
  if (!budget && !grossCollection && !boxOfficeVerdict) return null;

  const verdictStyle = getVerdictStyle(boxOfficeVerdict);
  const cur = currency || "USD";
  const recoveryPct =
    budget && budget > 0 && grossCollection != null
      ? Math.round((grossCollection / budget) * 100)
      : null;
  const isProfitable = recoveryPct !== null && recoveryPct >= 100;

  return (
    <section
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm",
        verdictStyle?.cardBorderClass
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className={cn(TYPOGRAPHY.h4, "flex items-center gap-2 text-foreground")}>
          <Landmark className="h-4 w-4" />
          Budget &amp; Box Office
        </h2>
        {verdictStyle && (
          <Badge
            variant="outline"
            className={cn(
              "px-2.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider",
              verdictStyle.badgeClass
            )}
          >
            {verdictStyle.label}
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {budget != null && (
          <div className="rounded-xl bg-muted/50 p-3">
            <span className={TYPOGRAPHY.bodyXs}>Production Budget</span>
            <p className={cn(TYPOGRAPHY.h3, "mt-0.5 tabular-nums text-foreground")}>
              {formatCompactCurrency(budget, cur) ?? `${cur} ${budget.toLocaleString()}`}
            </p>
          </div>
        )}
        {grossCollection != null && (
          <div className="rounded-xl bg-muted/50 p-3">
            <span className={TYPOGRAPHY.bodyXs}>Worldwide Gross</span>
            <p className={cn(TYPOGRAPHY.h3, "mt-0.5 tabular-nums text-foreground")}>
              {formatCompactCurrency(grossCollection, cur) ?? `${cur} ${grossCollection.toLocaleString()}`}
            </p>
          </div>
        )}
      </div>

      {recoveryPct !== null && (
        <div className="space-y-1.5 border-t border-border pt-3">
          <div className="flex items-center justify-between">
            <span
              className={cn(
                TYPOGRAPHY.meta,
                "flex items-center gap-1 font-semibold",
                isProfitable
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-destructive"
              )}
            >
              {isProfitable ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" />
              )}
              Budget Recovered
            </span>
            <span className={cn(TYPOGRAPHY.label, "font-mono tabular-nums text-foreground")}>
              {recoveryPct}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                isProfitable ? "bg-emerald-500" : "bg-amber-500"
              )}
              style={{ width: `${Math.min(100, recoveryPct)}%` }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
