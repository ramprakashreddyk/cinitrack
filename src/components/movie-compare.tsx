"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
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
  posterUrl: string | null;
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
              <SelectTrigger className="border-white/15 bg-white/5 text-white">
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
        <p className="rounded-2xl border border-dashed border-white/15 bg-white/4 p-8 text-center text-sm text-neutral-400">
          Select at least one movie above to compare box office metrics.
        </p>
      ) : (
        <>
          {/* Mobile Tug-of-War Versus View (Movie 1 vs Movie 2) */}
          <div className="space-y-3 md:hidden">
            {selected.length >= 2 ? (
              <Card className="border-white/15 bg-white/4 backdrop-blur-xl">
                <CardContent className="space-y-4 p-4">
                  {/* Split-Screen Poster A vs Poster B with VS badge */}
                  <div className="relative grid grid-cols-2 items-center gap-4 border-b border-white/10 pb-4">
                    <Link
                      href={`/movies/${selected[0].id}`}
                      className="flex flex-col items-center text-center"
                    >
                      <div className="aspect-2/3 w-24 overflow-hidden rounded-xl border border-indigo-400/50 bg-neutral-900 shadow-lg">
                        {selected[0].posterUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={selected[0].posterUrl}
                            alt={selected[0].title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-indigo-950 text-xs font-bold text-white">
                            {selected[0].title.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <span className="mt-2 line-clamp-1 text-xs font-bold text-indigo-300">
                        {selected[0].title}
                      </span>
                    </Link>

                    <span className="absolute left-1/2 top-1/2 z-10 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-linear-to-r from-indigo-500 to-cyan-500 text-[11px] font-black text-white shadow-lg">
                      VS
                    </span>

                    <Link
                      href={`/movies/${selected[1].id}`}
                      className="flex flex-col items-center text-center"
                    >
                      <div className="aspect-2/3 w-24 overflow-hidden rounded-xl border border-emerald-400/50 bg-neutral-900 shadow-lg">
                        {selected[1].posterUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={selected[1].posterUrl}
                            alt={selected[1].title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-emerald-950 text-xs font-bold text-white">
                            {selected[1].title.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <span className="mt-2 line-clamp-1 text-xs font-bold text-emerald-300">
                        {selected[1].title}
                      </span>
                    </Link>
                  </div>

                  {(
                    [
                      {
                        label: "Total Gross",
                        a: selected[0].achievedCollection,
                        b: selected[1].achievedCollection,
                      },
                      {
                        label: "Opening (Day 1)",
                        a: selected[0].day1,
                        b: selected[1].day1,
                      },
                      {
                        label: "First 3 Days",
                        a: selected[0].days3,
                        b: selected[1].days3,
                      },
                      {
                        label: "Week 1 (7d)",
                        a: selected[0].week1,
                        b: selected[1].week1,
                      },
                      {
                        label: "Peak Single Day",
                        a: selected[0].peakDay,
                        b: selected[1].peakDay,
                      },
                    ] as const
                  ).map((row) => {
                    const aVal = row.a ?? 0;
                    const bVal = row.b ?? 0;
                    const total = aVal + bVal;
                    const aPct = total > 0 ? Math.round((aVal / total) * 100) : 50;
                    return (
                      <div key={row.label} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-indigo-300">
                            {formatCrore(row.a)}
                          </span>
                          <span className="text-[11px] font-medium text-neutral-400">
                            {row.label}
                          </span>
                          <span className="font-bold text-emerald-300">
                            {formatCrore(row.b)}
                          </span>
                        </div>
                        <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                            className="origin-left bg-indigo-500"
                            style={{ width: `${aPct}%` }}
                          />
                          <motion.div
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: 1 }}
                            viewport={{ once: true, amount: 0.2 }}
                            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                            className="origin-right bg-emerald-500"
                            style={{ width: `${100 - aPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            ) : (
              <p className="rounded-xl border border-white/10 bg-white/4 p-4 text-center text-xs text-neutral-400">
                Select at least 2 movies above for head-to-head versus bars.
              </p>
            )}
          </div>

          {/* Desktop Full Table */}
          <Card className="hidden overflow-hidden border-white/10 bg-[#121521]/90 md:block">
            <CardContent className="overflow-x-auto p-0">
              <table className="w-full min-w-130 text-left text-sm">
                <thead className="border-b border-white/10 bg-white/4">
                  <tr>
                    <th className="w-40 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-neutral-400">
                      Metric
                    </th>
                    {selected.map((m) => (
                      <th key={m.id} className="px-4 py-3 font-semibold text-white">
                        <Link
                          href={`/movies/${m.id}`}
                          className="hover:text-indigo-300 hover:underline"
                        >
                          {m.title}
                        </Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {metrics.map((row) => (
                    <tr key={row.label} className="hover:bg-white/4">
                      <td className="px-4 py-2.5 text-xs font-medium text-neutral-400">
                        {row.label}
                      </td>
                      {selected.map((m) => (
                        <td key={m.id} className="px-4 py-2.5 text-neutral-200">
                          {row.render(m)}
                        </td>
                      ))}
                    </tr>
                  ))}

                  {maxDaysToShow > 0 && (
                    <tr className="bg-white/4">
                      <td
                        colSpan={selected.length + 1}
                        className="px-4 py-2 text-xs font-semibold uppercase tracking-wide text-neutral-400"
                      >
                        Day-by-Day Comparison (First {maxDaysToShow} Days)
                      </td>
                    </tr>
                  )}

                  {Array.from({ length: maxDaysToShow }, (_, dayIdx) => (
                    <tr key={dayIdx} className="hover:bg-white/4">
                      <td className="px-4 py-2 text-xs font-medium text-neutral-400">
                        Day {dayIdx + 1}
                      </td>
                      {selected.map((m) => (
                        <td key={m.id} className="px-4 py-2 text-neutral-200">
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
        </>
      )}
    </div>
  );
}
