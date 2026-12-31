"use client";

import { motion } from "framer-motion";
import { formatCrore } from "@/lib/format";
import { Badge } from "@/components/ui/badge";

export function CollectionBar({
  target,
  achieved,
  compact = false,
}: {
  target: number | null;
  achieved: number | null;
  compact?: boolean;
}) {
  const hasData = target != null || achieved != null;
  if (!hasData) {
    return (
      <p className="text-[11px] text-neutral-500">No collection data yet.</p>
    );
  }

  const achievedAmount = achieved ?? 0;
  const hasTarget = target != null && target > 0;
  const rawPercent = hasTarget
    ? Math.round((achievedAmount / target) * 100)
    : null;
  const percent = rawPercent != null ? Math.min(rawPercent, 999) : null;
  const barWidth = percent != null ? Math.min(percent, 100) : 0;
  const remaining = hasTarget ? target - achievedAmount : null;

  const barGradient =
    percent != null && percent >= 100
      ? "from-emerald-400 to-teal-400"
      : percent != null && percent >= 60
        ? "from-indigo-400 to-violet-400"
        : "from-amber-400 to-orange-400";

  const badgeStyle =
    percent != null && percent >= 100
      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
      : percent != null && percent >= 60
        ? "border-indigo-500/30 bg-indigo-500/15 text-indigo-300"
        : "border-amber-500/30 bg-amber-500/15 text-amber-300";

  if (compact) {
    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-1 text-[11px]">
          <span className="truncate font-semibold text-emerald-400">
            {achieved != null ? formatCrore(achieved) : "₹0 Cr"}
            {hasTarget && (
              <span className="font-normal text-neutral-400">
                {" "}
                / {formatCrore(target)}
              </span>
            )}
          </span>
          {percent != null && (
            <span
              className={`shrink-0 font-bold ${
                percent >= 100 ? "text-emerald-400" : "text-neutral-300"
              }`}
            >
              {percent}%
            </span>
          )}
        </div>

        {hasTarget && percent != null && (
          <>
            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"
              role="progressbar"
              aria-valuenow={Math.min(percent, 100)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <motion.div
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className={`h-full origin-left rounded-full bg-linear-to-r ${barGradient}`}
                style={{ width: `${barWidth}%` }}
              />
            </div>
            {remaining != null && (
              <p className="truncate text-[10px] font-medium text-neutral-400">
                {remaining <= 0
                  ? `Breakeven ✓ (+${formatCrore(Math.abs(remaining))})`
                  : `${formatCrore(remaining)} to breakeven`}
              </p>
            )}
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs sm:text-sm">
        <span className="text-neutral-400">
          Total{" "}
          <span className="font-semibold text-emerald-400">
            {achieved != null ? formatCrore(achieved) : "₹0 Cr"}
          </span>
        </span>
        <span className="text-neutral-400">
          Breakeven{" "}
          <span className="font-semibold text-neutral-200">
            {formatCrore(target)}
          </span>
        </span>
      </div>

      {hasTarget && percent != null && (
        <>
          <div
            className="h-2.5 w-full overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-valuenow={Math.min(percent, 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Box office progress: ${percent}% of target`}
          >
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className={`h-full origin-left rounded-full bg-linear-to-r ${barGradient}`}
              style={{ width: `${barWidth}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <Badge variant="outline" className={`text-[11px] ${badgeStyle}`}>
              {percent >= 100
                ? `Breakeven ✓ (${percent}%)`
                : `${percent}% recovered`}
            </Badge>
            {remaining != null && (
              <span className="text-xs font-medium text-neutral-400">
                {remaining <= 0
                  ? `+${formatCrore(Math.abs(remaining))} profit`
                  : `${formatCrore(remaining)} to breakeven`}
              </span>
            )}
          </div>
        </>
      )}
    </div>
  );
}
