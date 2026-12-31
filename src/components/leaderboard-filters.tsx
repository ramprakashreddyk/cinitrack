"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const METRIC_LABELS: Record<string, string> = {
  revenue: "Total Revenue",
  "target-pct": "Target %",
  "peak-day": "Peak Day",
  "daily-avg": "Daily Avg",
};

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
  const [mobileOpen, setMobileOpen] = useState(false);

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

  const activeCount =
    (metric !== "revenue" ? 1 : 0) +
    (month !== "all" ? 1 : 0) +
    (status !== "all" ? 1 : 0);
  const hasFilters = activeCount > 0;

  return (
    <>
      {/* Mobile Filter Popup Trigger */}
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-white/4 p-3 backdrop-blur-xl md:hidden">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-300">
          <span className="font-medium text-white">
            {METRIC_LABELS[metric] ?? "Total Revenue"}
          </span>
          {month !== "all" && <Badge variant="secondary">{month}</Badge>}
          {status !== "all" && <Badge variant="secondary">{status}</Badge>}
        </div>

        <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
          <DialogTrigger asChild>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="shrink-0 rounded-xl"
            >
              <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" />
              Filters
              {activeCount > 0 && (
                <Badge className="ml-1.5 h-5 min-w-5 rounded-full bg-indigo-600 px-1.5 text-[11px] text-white">
                  {activeCount}
                </Badge>
              )}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Leaderboard Filters</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Rank by</Label>
                <Select
                  value={metric}
                  onValueChange={(value) => pushParams({ metric: value })}
                >
                  <SelectTrigger className="w-full border-white/15 bg-white/5 text-white">
                    <SelectValue placeholder="Rank by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="revenue">Total Revenue (Cr)</SelectItem>
                    <SelectItem value="target-pct">Target Achievement (%)</SelectItem>
                    <SelectItem value="peak-day">Peak Single Day (Cr)</SelectItem>
                    <SelectItem value="daily-avg">Daily Average (Cr)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Timeframe</Label>
                <Select
                  value={month}
                  onValueChange={(value) => pushParams({ month: value })}
                >
                  <SelectTrigger className="w-full border-white/15 bg-white/5 text-white">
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
              </div>

              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select
                  value={status}
                  onValueChange={(value) => pushParams({ status: value })}
                >
                  <SelectTrigger className="w-full border-white/15 bg-white/5 text-white">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Movies</SelectItem>
                    <SelectItem value="now-showing">Now Showing (5d)</SelectItem>
                    <SelectItem value="released">Already Released</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="flex-row justify-between gap-2 sm:justify-between">
              {hasFilters ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setMobileOpen(false);
                    router.push("/leaderboard");
                  }}
                >
                  <X className="mr-1 h-3.5 w-3.5" />
                  Reset
                </Button>
              ) : (
                <span />
              )}
              <Button
                type="button"
                size="sm"
                onClick={() => setMobileOpen(false)}
                className="bg-indigo-600 text-white hover:bg-indigo-500"
              >
                Done
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Desktop Inline Filters */}
      <div className="hidden flex-wrap items-center gap-2 rounded-2xl border border-white/15 bg-white/4 p-4 backdrop-blur-xl md:flex">
        <Select
          value={metric}
          onValueChange={(value) => pushParams({ metric: value })}
        >
          <SelectTrigger className="w-52 border-white/15 bg-white/5 text-white" aria-label="Rank by metric">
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
          <SelectTrigger className="w-44 border-white/15 bg-white/5 text-white" aria-label="Filter by month">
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
          <SelectTrigger className="w-44 border-white/15 bg-white/5 text-white" aria-label="Filter by status">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Movies</SelectItem>
            <SelectItem value="now-showing">Now Showing (20d)</SelectItem>
            <SelectItem value="released">Already Released</SelectItem>
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => router.push("/leaderboard")}
            className="text-neutral-400 hover:bg-white/10 hover:text-white"
          >
            <X className="mr-1 h-3.5 w-3.5" />
            Reset
          </Button>
        )}
      </div>
    </>
  );
}
