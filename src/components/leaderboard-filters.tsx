"use client";

import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function LeaderboardFilters({
  metric,
  month,
  status,
  monthOptions,
}: {
  metric: string;
  month: string;
  status: string;
  monthOptions: { value: string; label: string }[];
}) {
  const router = useRouter();

  function pushParams(overrides: {
    metric?: string;
    month?: string;
    status?: string;
  }) {
    const nextMetric = overrides.metric ?? metric;
    const nextMonth = overrides.month ?? month;
    const nextStatus = overrides.status ?? status;

    const params = new URLSearchParams();
    if (nextMetric && nextMetric !== "revenue") params.set("metric", nextMetric);
    if (nextMonth && nextMonth !== "all") params.set("month", nextMonth);
    if (nextStatus && nextStatus !== "all") params.set("status", nextStatus);

    const qs = params.toString();
    router.push(qs ? `/leaderboard?${qs}` : "/leaderboard");
  }

  const hasFilters =
    metric !== "revenue" || month !== "all" || status !== "all";

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-neutral-200/80 bg-white/80 p-4 shadow-sm">
      <Select
        value={metric}
        onValueChange={(value) => pushParams({ metric: value })}
      >
        <SelectTrigger className="w-full bg-white sm:w-52" aria-label="Rank by metric">
          <SelectValue placeholder="Rank by" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="revenue">Total Revenue (Cr)</SelectItem>
          <SelectItem value="target-pct">Target Achievement (%)</SelectItem>
          <SelectItem value="peak-day">Peak Single Day (Cr)</SelectItem>
          <SelectItem value="daily-avg">Daily Average (Cr)</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={month}
        onValueChange={(value) => pushParams({ month: value })}
      >
        <SelectTrigger className="w-full bg-white sm:w-44" aria-label="Filter by month">
          <SelectValue placeholder="Timeframe" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Time</SelectItem>
          {monthOptions.map((m) => (
            <SelectItem key={m.value} value={m.value}>
              {m.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={status}
        onValueChange={(value) => pushParams({ status: value })}
      >
        <SelectTrigger className="w-full bg-white sm:w-44" aria-label="Filter by status">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Movies</SelectItem>
          <SelectItem value="now-showing">Now Showing (5d)</SelectItem>
          <SelectItem value="released">Already Released</SelectItem>
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => router.push("/leaderboard")}
          className="text-neutral-500 hover:text-neutral-900"
        >
          <X className="mr-1 h-3.5 w-3.5" />
          Reset
        </Button>
      )}
    </div>
  );
}
