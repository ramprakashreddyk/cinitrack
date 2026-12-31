"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Film,
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { MOVIE_LANGUAGES, type MovieLanguage } from "@/lib/movie-constants";
import type { TmdbCandidateMovie } from "@/lib/tmdb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface EditableCandidate extends TmdbCandidateMovie {
  selected: boolean;
  targetCollection: string;
}

const LANGUAGE_FILTERS = [
  { code: "te", label: "Telugu" },
  { code: "hi", label: "Hindi" },
  { code: "ta", label: "Tamil" },
  { code: "ml", label: "Malayalam" },
  { code: "kn", label: "Kannada" },
  { code: "en", label: "English" },
];

type RangeMode = "last" | "this" | "next" | "trending" | "custom";

function formatYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function defaultCustomRange() {
  const start = new Date();
  const end = new Date();
  end.setDate(end.getDate() + 14);
  return { from: formatYmd(start), to: formatYmd(end) };
}

export function WeeklyImportModal() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(() => searchParams.get("import") === "1");
  const [rangeMode, setRangeMode] = useState<RangeMode>("this");
  const [customFrom, setCustomFrom] = useState(() => defaultCustomRange().from);
  const [customTo, setCustomTo] = useState(() => defaultCustomRange().to);
  const [selectedLangs, setSelectedLangs] = useState<string[]>(
    LANGUAGE_FILTERS.map((l) => l.code)
  );
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: "",
    end: "",
  });
  const [candidates, setCandidates] = useState<EditableCandidate[]>([]);
  const [notifyFamily, setNotifyFamily] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadCandidates = useCallback(
    async (
      mode: RangeMode,
      langs: string[],
      fromDate: string,
      toDate: string
    ) => {
      setLoading(true);
      setError(null);
      setSuccessMsg(null);
      try {
        const params = new URLSearchParams({
          languages: langs.join(","),
        });
        if (mode === "trending") {
          params.set("mode", "trending");
        } else if (mode === "custom") {
          if (fromDate) params.set("startDate", fromDate);
          if (toDate) params.set("endDate", toDate);
        } else {
          const offset = mode === "last" ? -1 : mode === "next" ? 1 : 0;
          params.set("weekOffset", String(offset));
        }
        const res = await fetch(`/api/movies/import?${params.toString()}`, {
          cache: "no-store",
        });
        const data = (await res.json()) as {
          configured?: boolean;
          startDate?: string;
          endDate?: string;
          movies?: TmdbCandidateMovie[];
          error?: string;
        };

        setConfigured(data.configured !== false);
        setDateRange({
          start: data.startDate ?? "",
          end: data.endDate ?? "",
        });

        if (data.error) {
          setError(data.error);
        }

        const list = (data.movies ?? []).map((m) => ({
          ...m,
          selected: !m.alreadyExists,
          targetCollection: "",
        }));
        setCandidates(list);
      } catch {
        setError("Could not reach the server. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const hasInitialFetchRef = useRef(false);

  useEffect(() => {
    if (!open) {
      hasInitialFetchRef.current = false;
      return;
    }
    if (hasInitialFetchRef.current) return;
    hasInitialFetchRef.current = true;
    const timer = setTimeout(() => {
      void loadCandidates(rangeMode, selectedLangs, customFrom, customTo);
    }, 0);
    return () => clearTimeout(timer);
    // Only auto-fetch once when modal opens; subsequent fetches use Apply Filters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const selectedCount = useMemo(
    () => candidates.filter((c) => c.selected && !c.alreadyExists).length,
    [candidates]
  );

  function toggleLang(code: string) {
    setSelectedLangs((prev) => {
      if (prev.includes(code)) {
        return prev.length > 1 ? prev.filter((c) => c !== code) : prev;
      }
      return [...prev, code];
    });
  }

  function toggleMovie(tmdbId: number) {
    setCandidates((prev) =>
      prev.map((m) =>
        m.tmdbId === tmdbId && !m.alreadyExists
          ? { ...m, selected: !m.selected }
          : m
      )
    );
  }

  function updateMovieField(
    tmdbId: number,
    patch: Partial<Pick<EditableCandidate, "language" | "targetCollection">>
  ) {
    setCandidates((prev) =>
      prev.map((m) => (m.tmdbId === tmdbId ? { ...m, ...patch } : m))
    );
  }

  async function handlePublish() {
    const toPublish = candidates.filter((c) => c.selected && !c.alreadyExists);
    if (toPublish.length === 0) return;

    setPublishing(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch("/api/movies/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notifyFamily,
          movies: toPublish.map((m) => ({
            tmdbId: m.tmdbId,
            title: m.title,
            releaseDate: m.releaseDate,
            language: m.language,
            targetCollection: m.targetCollection
              ? Number(m.targetCollection)
              : null,
            director: m.director,
            directorPhotoUrl: m.directorPhotoUrl,
            actor: m.actor,
            actorPhotoUrl: m.actorPhotoUrl,
            actress: m.actress,
            actressPhotoUrl: m.actressPhotoUrl,
            musicDirector: m.musicDirector,
            musicDirectorPhotoUrl: m.musicDirectorPhotoUrl,
            productionHouse: m.productionHouse,
            posterUrl: m.posterUrl,
            backdropUrl: m.backdropUrl,
            trailerKey: m.trailerKey,
            overview: m.overview,
            tagline: m.tagline,
            runtime: m.runtime,
            genres: m.genres,
            certification: m.certification,
            tmdbRating: m.tmdbRating,
            ottProviders: m.ottProviders,
          })),
        }),
      });
      const data = (await res.json()) as {
        createdCount?: number;
        skippedCount?: number;
        pushResult?: { sent: number };
        error?: string;
      };

      if (!res.ok) {
        setError(data.error || "Failed to publish selected movies.");
        return;
      }

      const publishedIds = new Set(toPublish.map((m) => m.tmdbId));
      setCandidates((prev) =>
        prev.map((m) =>
          publishedIds.has(m.tmdbId)
            ? { ...m, alreadyExists: true, selected: false }
            : m
        )
      );

      const pushedText =
        notifyFamily && (data.pushResult?.sent ?? 0) > 0
          ? ` Sent push alert to ${data.pushResult?.sent} device(s).`
          : "";
      setSuccessMsg(
        `Published ${data.createdCount ?? 0} movie(s) to Box Office!${pushedText}`
      );
      router.refresh();
    } catch {
      setError("Failed to publish movies. Please try again.");
    } finally {
      setPublishing(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          className="rounded-full border-indigo-400/35 bg-linear-to-r from-indigo-500/20 to-cyan-500/20 text-indigo-200 hover:from-indigo-500/30 hover:to-cyan-500/30 hover:text-white"
        >
          <Sparkles className="mr-1.5 h-4 w-4" />
          Import This Week
        </Button>
      </DialogTrigger>

      <DialogContent className="flex max-h-[90vh] max-w-3xl flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-white/10 px-4 py-3.5 sm:px-5 sm:py-4">
          <DialogTitle className="flex items-center gap-2 text-base text-white sm:text-lg">
            <Sparkles className="h-4 w-4 text-cyan-400 sm:h-5 sm:w-5" />
            Import Weekly Releases (TMDB)
          </DialogTitle>
          <DialogDescription className="hidden text-xs text-neutral-400 sm:block">
            Pick which upcoming movies to publish. Cast, director &amp; studio are
            linked automatically.
          </DialogDescription>
        </DialogHeader>

        {/* Controls Bar */}
        <div className="space-y-2 border-b border-white/10 bg-white/3 px-4 py-2.5 backdrop-blur-xl sm:space-y-2.5 sm:px-5 sm:py-3">
          {/* Range Mode Tabs */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto sm:flex-wrap sm:overflow-visible">
            {(
              [
                { mode: "last", label: "Last Week" },
                { mode: "this", label: "This Week" },
                { mode: "next", label: "Next Week" },
                { mode: "trending", label: "Trending" },
                { mode: "custom", label: "Custom" },
              ] as const
            ).map((tab) => (
              <Button
                key={tab.mode}
                type="button"
                size="sm"
                variant={rangeMode === tab.mode ? "default" : "outline"}
                onClick={() => setRangeMode(tab.mode)}
                className="h-7 shrink-0 rounded-full px-3 text-xs"
              >
                {tab.label}
              </Button>
            ))}
            {dateRange.start &&
              rangeMode !== "custom" &&
              rangeMode !== "trending" && (
                <span className="ml-1 hidden items-center gap-1 text-xs text-neutral-400 sm:inline-flex">
                  <Calendar className="h-3.5 w-3.5" />
                  {dateRange.start} to {dateRange.end}
                </span>
              )}
          </div>

          {/* Custom Date Range: single 2-col row on mobile */}
          {rangeMode === "custom" && (
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center gap-1.5">
                <span className="shrink-0 text-[11px] font-medium text-neutral-400">
                  From
                </span>
                <Input
                  type="date"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="h-8 min-w-0 flex-1 border-white/15 bg-white/5 px-2 text-xs text-white"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="shrink-0 text-[11px] font-medium text-neutral-400">
                  To
                </span>
                <Input
                  type="date"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="h-8 min-w-0 flex-1 border-white/15 bg-white/5 px-2 text-xs text-white"
                />
              </div>
            </div>
          )}

          {/* Language Pills + Single Apply Button */}
          <div className="flex items-center justify-between gap-2">
            <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto sm:flex-wrap sm:overflow-visible">
              {LANGUAGE_FILTERS.map((lang) => {
                const active = selectedLangs.includes(lang.code);
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => toggleLang(lang.code)}
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                      active
                        ? "border-cyan-400/50 bg-indigo-500/25 text-cyan-200"
                        : "border-white/15 bg-white/5 text-neutral-400 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>

            <Button
              type="button"
              size="sm"
              disabled={loading}
              onClick={() =>
                loadCandidates(rangeMode, selectedLangs, customFrom, customTo)
              }
              className="h-7 shrink-0 rounded-full bg-linear-to-r from-indigo-500 to-cyan-500 px-3 text-xs text-white hover:from-indigo-400 hover:to-cyan-400"
            >
              <RefreshCw
                className={`mr-1 h-3 w-3 ${loading ? "animate-spin" : ""}`}
              />
              Apply
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5 sm:px-5 sm:py-4">
          {!configured && (
            <div className="rounded-xl border border-amber-400/30 bg-amber-500/15 p-4 text-sm text-amber-200">
              <p className="font-semibold">TMDB API Key Required</p>
              <p className="mt-1 text-xs leading-relaxed text-amber-200/80">
                Add your free TMDB API key to{" "}
                <code className="rounded bg-amber-500/20 px-1 py-0.5">
                  .env.local
                </code>{" "}
                as{" "}
                <code className="rounded bg-amber-500/20 px-1 py-0.5">
                  TMDB_API_KEY=your_key_here
                </code>{" "}
                and restart the dev server to fetch weekly releases.
              </p>
            </div>
          )}

          {error && configured && (
            <div className="mb-3 rounded-xl border border-rose-400/30 bg-rose-500/15 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="mb-3 flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-sm text-neutral-400">
              <Loader2 className="mb-2 h-6 w-6 animate-spin text-indigo-400" />
              Fetching releases &amp; credits from TMDB...
            </div>
          ) : candidates.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-sm text-neutral-400">
              <Film className="mb-2 h-7 w-7 text-neutral-500" />
              No theatrical releases found for this week and language filter.
            </div>
          ) : (
            <div className="space-y-2.5">
              {candidates.map((movie) => (
                <div
                  key={movie.tmdbId}
                  className={`flex flex-col gap-3 rounded-2xl border p-3 backdrop-blur-xl transition-colors sm:flex-row sm:items-center ${
                    movie.alreadyExists
                      ? "border-white/10 bg-white/3 opacity-60"
                      : movie.selected
                        ? "border-indigo-400/45 bg-indigo-500/12"
                        : "border-white/12 bg-white/4"
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <input
                      type="checkbox"
                      checked={movie.selected && !movie.alreadyExists}
                      disabled={movie.alreadyExists}
                      onChange={() => toggleMovie(movie.tmdbId)}
                      className="mt-1 h-4 w-4 shrink-0 rounded border-white/25 bg-white/5 accent-indigo-500 focus:ring-indigo-500"
                    />

                    {movie.posterUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={movie.posterUrl}
                        alt={movie.title}
                        className="h-16 w-11 shrink-0 rounded-lg border border-white/15 object-cover shadow-md"
                      />
                    ) : (
                      <div className="flex h-16 w-11 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-neutral-500">
                        <Film className="h-5 w-5" />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-white">
                          {movie.title}
                        </span>
                        <Badge
                          variant="secondary"
                          className="border border-white/10 bg-white/10 text-[11px] text-neutral-200"
                        >
                          {movie.releaseDate}
                        </Badge>
                        {movie.alreadyExists && (
                          <Badge className="border border-emerald-400/30 bg-emerald-500/20 text-[11px] text-emerald-300 hover:bg-emerald-500/20">
                            Already in tracker
                          </Badge>
                        )}
                      </div>

                      <p className="mt-1 truncate text-xs text-neutral-400">
                        {[
                          movie.director ? `Dir: ${movie.director}` : null,
                          movie.actor ? `Actor: ${movie.actor}` : null,
                          movie.actress ? `Actress: ${movie.actress}` : null,
                          movie.productionHouse
                            ? `Studio: ${movie.productionHouse}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" • ") || "Credits not listed yet"}
                      </p>
                    </div>
                  </div>

                  {!movie.alreadyExists && (
                    <div className="flex shrink-0 items-center gap-2 pl-7 sm:pl-0">
                      <Select
                        value={movie.language ?? "__none__"}
                        onValueChange={(val) =>
                          updateMovieField(movie.tmdbId, {
                            language:
                              val === "__none__"
                                ? null
                                : (val as MovieLanguage),
                          })
                        }
                      >
                        <SelectTrigger className="h-8 w-28 text-xs">
                          <SelectValue placeholder="Language" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__none__">No Lang</SelectItem>
                          {MOVIE_LANGUAGES.map((lang) => (
                            <SelectItem key={lang} value={lang}>
                              {lang}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Input
                        type="number"
                        min={0}
                        step="0.5"
                        placeholder="Target Cr"
                        value={movie.targetCollection}
                        onChange={(e) =>
                          updateMovieField(movie.tmdbId, {
                            targetCollection: e.target.value,
                          })
                        }
                        className="h-8 w-24 text-xs"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0b0d14]/90 px-4 py-3 backdrop-blur-xl sm:px-5">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-neutral-300">
            <input
              type="checkbox"
              checked={notifyFamily}
              onChange={(e) => setNotifyFamily(e.target.checked)}
              className="h-4 w-4 rounded border-white/25 bg-white/5 accent-indigo-500 focus:ring-indigo-500"
            />
            Notify family (Push + In-App alert)
          </label>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setOpen(false)}
              className="text-neutral-300 hover:bg-white/10 hover:text-white"
            >
              Close
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={selectedCount === 0 || publishing}
              onClick={handlePublish}
              className="rounded-full bg-linear-to-r from-indigo-600 to-violet-600 px-4 hover:from-indigo-500 hover:to-violet-500"
            >
              {publishing ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Publishing...
                </>
              ) : (
                `Publish Selected (${selectedCount})`
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
