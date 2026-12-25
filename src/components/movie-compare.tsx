"use client";

import { useState } from "react";
import Link from "next/link";
import { formatCrore, formatDate, getVerdictBadge } from "@/lib/format";
import type { MovieVerdict } from "@/lib/db/models/movie.model";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface ComparableMovie {
  id: string;
  title: string;
  releaseDate: string;
  language: string | null;
  director: string;
  actor: string;
  actress: string;
  productionHouse: string;
  targetCollection: number | null;
  achievedCollection: number | null;
  verdict: MovieVerdict | null;
  day1: number | null;
  days3: number | null;
  week1: number | null;
  peakDay: number | null;
  dailyAvg: number | null;
  daysLogged: number;
  dailyAmounts: number[];
}

const NONE = "__none__";

export function MovieCompare({ movies }: { movies: ComparableMovie[] }) {
  const [selectedIds, setSelectedIds] = useState<[string, string, string]>(() => [
    movies[0]?.id ?? NONE,
    movies[1]?.id ?? NONE,
    movies[2]?.id ?? NONE,
  ]);

  const byId = new Map(movies.map((m) => [m.id, m]));
  const selected = selectedIds
    .map((id) => (id !== NONE ? byId.get(id) ?? null : null))
    .filter((m): m is ComparableMovie => m !== null);

  function setSlot(slot: 0 | 1 | 2, value: string) {
    setSelectedIds((prev) => {
      const next: [string, string, string] = [...prev] as [
        string,
        string,
        string,
      ];
      next[slot] = value;
      return next;
    });
  }

  const maxDaysToShow = Math.min(
    10,
    Math.max(0, ...selected.map((m) => m.dailyAmounts.length))
  );

  const metrics: {
    label: string;
    render: (m: ComparableMovie) => React.ReactNode;
  }[] = [
    {
      label: "Release Date",
      render: (m) => formatDate(m.releaseDate),
    },
    {
      label: "Language",
      render: (m) => m.language || "—",
    },
    {
      label: "Director",
      render: (m) => m.director || "—",
    },
    {
      label: "Cast",
      render: (m) =>
        [m.actor, m.actress].filter(Boolean).join(" • ") || "—",
    },
    {
      label: "Studio",
      render: (m) => m.productionHouse || "—",
    },
    {
      label: "Verdict",
      render: (m) => {
        const v = getVerdictBadge(
          m.targetCollection,
          m.achievedCollection,
          m.verdict
        );
        return v ? (
          <Badge variant="outline" className={v.className}>
            {v.label}
          </Badge>
        ) : (
          "—"
        );
      },
    },
    {
      label: "Target",
      render: (m) => formatCrore(m.targetCollection),
    },
    {
      label: "Total Achieved",
      render: (m) => (
        <span className="font-bold text-emerald-700">
          {formatCrore(m.achievedCollection)}
        </span>
      ),
    },
    {
      label: "Target %",
      render: (m) =>
        m.targetCollection && m.targetCollection > 0 && m.achievedCollection != null
          ? `${Math.round((m.achievedCollection / m.targetCollection) * 100)}%`
          : "—",
    },
    {
      label: "Opening (Day 1)",
      render: (m) => formatCrore(m.day1),
    },
    {
      label: "First 3 Days",
      render: (m) => formatCrore(m.days3),
    },
    {
      label: "Week 1 (7d)",
      render: (m) => formatCrore(m.week1),
    },
    {
      label: "Peak Single Day",
      render: (m) => formatCrore(m.peakDay),
    },
    {
      label: "Daily Average",
      render: (m) => formatCrore(m.dailyAvg),
    },
    {
      label: "Days Logged",
      render: (m) => String(m.daysLogged),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        {([0, 1, 2] as const).map((slot) => (
          <div key={slot} className="space-y-1.5">
            <p className="text-xs font-medium text-neutral-500">
              Movie {slot + 1}
            </p>
            <Select
              value={selectedIds[slot]}
              onValueChange={(value) => setSlot(slot, value)}
            >
              <SelectTrigger className="bg-white">
                <SelectValue placeholder="Select a movie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>— None —</SelectItem>
                {movies.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </div>

      {selected.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-300 bg-white/50 p-8 text-center text-sm text-neutral-500">
          Select at least one movie above to compare box office metrics.
        </p>
      ) : (
        <Card className="overflow-hidden">
          <CardContent className="overflow-x-auto p-0">
            <table className="w-full min-w-130 text-left text-sm">
              <thead className="border-b border-neutral-200 bg-neutral-50/80">
                <tr>
                  <th className="w-40 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                    Metric
                  </th>
                  {selected.map((m) => (
                    <th key={m.id} className="px-4 py-3 font-semibold text-neutral-900">
                      <Link
                        href={`/movies/${m.id}`}
                        className="hover:text-indigo-600 hover:underline"
                      >
                        {m.title}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {metrics.map((row) => (
                  <tr key={row.label} className="hover:bg-neutral-50/60">
                    <td className="px-4 py-2.5 text-xs font-medium text-neutral-500">
                      {row.label}
                    </td>
                    {selected.map((m) => (
                      <td key={m.id} className="px-4 py-2.5 text-neutral-800">
                        {row.render(m)}
                      </td>
                    ))}
                  </tr>
                ))}

                {maxDaysToShow > 0 && (
                  <tr className="bg-neutral-50/80">
                    <td
                      colSpan={selected.length + 1}
                      className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-neutral-500"
                    >
                      Day-by-Day Comparison (First {maxDaysToShow} Days)
                    </td>
                  </tr>
                )}

                {Array.from({ length: maxDaysToShow }, (_, dayIdx) => (
                  <tr key={dayIdx} className="hover:bg-neutral-50/60">
                    <td className="px-4 py-2 text-xs font-medium text-neutral-500">
                      Day {dayIdx + 1}
                    </td>
                    {selected.map((m) => (
                      <td key={m.id} className="px-4 py-2 text-neutral-800">
                        {m.dailyAmounts[dayIdx] != null
                          ? formatCrore(m.dailyAmounts[dayIdx])
                          : "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
