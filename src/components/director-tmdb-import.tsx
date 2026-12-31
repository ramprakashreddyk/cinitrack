"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Film, Loader2, Sparkles, User } from "lucide-react";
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

interface EditableFilm extends TmdbCandidateMovie {
  selected: boolean;
}

export function DirectorTmdbImport({
  personId,
  personName,
  role = "director",
}: {
  personId: string;
  personName: string;
  role?: "director" | "cast" | "all";
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [profile, setProfile] = useState<{
    name: string;
    photoUrl: string | null;
    bio: string | null;
  } | null>(null);
  const [movies, setMovies] = useState<EditableFilm[]>([]);
  const [notifyFamily, setNotifyFamily] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadFilmography = useCallback(async () => {
    setLoading(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(
        `/api/directors/${personId}/tmdb?role=${role}`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as {
        configured?: boolean;
        person?: { name: string; photoUrl: string | null; bio: string | null } | null;
        movies?: TmdbCandidateMovie[];
        error?: string;
      };
      if (data.error) setError(data.error);
      setProfile(data.person ?? null);
      setMovies(
        (data.movies ?? []).map((m) => ({
          ...m,
          selected: false,
        }))
      );
    } catch {
      setError("Failed to fetch filmography from TMDB.");
    } finally {
      setLoading(false);
    }
  }, [personId, role]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      void loadFilmography();
    }, 0);
    return () => clearTimeout(t);
  }, [open, loadFilmography]);

  const selectedCount = movies.filter((m) => m.selected && !m.alreadyExists).length;

  function toggleMovie(tmdbId: number) {
    setMovies((prev) =>
      prev.map((m) =>
        m.tmdbId === tmdbId && !m.alreadyExists
          ? { ...m, selected: !m.selected }
          : m
      )
    );
  }

  async function handlePublish() {
    const toPublish = movies.filter((m) => m.selected && !m.alreadyExists);
    if (toPublish.length === 0) return;

    setPublishing(true);
    setError(null);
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
            director: role === "director" ? personName : m.director,
            posterUrl: m.posterUrl,
            backdropUrl: m.backdropUrl,
            overview: m.overview,
            tmdbRating: m.tmdbRating,
          })),
        }),
      });
      const data = (await res.json()) as {
        createdCount?: number;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Failed to import selected films.");
        return;
      }

      const publishedIds = new Set(toPublish.map((m) => m.tmdbId));
      setMovies((prev) =>
        prev.map((m) =>
          publishedIds.has(m.tmdbId)
            ? { ...m, alreadyExists: true, selected: false }
            : m
        )
      );
      setSuccessMsg(`Added ${data.createdCount ?? 0} film(s) to ${personName}!`);
      router.refresh();
    } catch {
      setError("Failed to import selected films.");
    } finally {
      setPublishing(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-full border-indigo-400/35 bg-indigo-500/20 text-indigo-200 hover:bg-indigo-500/30 hover:text-white"
        >
          <Sparkles className="mr-1.5 h-3.5 w-3.5" />
          <span className="sm:hidden">Import TMDB</span>
          <span className="hidden sm:inline">Import Filmography (TMDB)</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="flex max-h-[88vh] max-w-2xl flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-white/10 px-5 py-4">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="h-5 w-5 text-indigo-600" />
            {personName} — TMDB Filmography
          </DialogTitle>
          <DialogDescription>
            Select films to import with posters, trailers &amp; cast automatically.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {profile && (
            <div className="mb-4 flex items-center gap-3 rounded-xl border border-white/12 bg-white/4 p-3">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full bg-neutral-200">
                {profile.photoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.photoUrl}
                    alt={profile.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-neutral-400">
                    <User className="h-5 w-5" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">
                  {profile.name}
                </p>
                {profile.bio && (
                  <p className="line-clamp-2 text-xs text-neutral-500">
                    {profile.bio}
                  </p>
                )}
              </div>
            </div>
          )}

          {error && (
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
            <div className="flex flex-col items-center justify-center py-12 text-sm text-neutral-500">
              <Loader2 className="mb-2 h-6 w-6 animate-spin text-indigo-600" />
              Loading filmography from TMDB...
            </div>
          ) : movies.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-sm text-neutral-500">
              <Film className="mb-2 h-7 w-7 text-neutral-400" />
              No TMDB filmography found for {personName}.
            </div>
          ) : (
            <div className="space-y-2">
              {movies.map((m) => (
                <label
                  key={m.tmdbId}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-2.5 transition-colors ${
                    m.alreadyExists
                      ? "cursor-default border-white/10 bg-white/3 opacity-60"
                      : m.selected
                        ? "border-indigo-400/45 bg-indigo-500/15"
                        : "border-white/12 bg-white/4 hover:bg-white/8"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={m.selected && !m.alreadyExists}
                    disabled={m.alreadyExists}
                    onChange={() => toggleMovie(m.tmdbId)}
                    className="h-4 w-4 shrink-0 rounded border-white/25 bg-white/5 accent-indigo-500"
                  />
                  {m.posterUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.posterUrl}
                      alt={m.title}
                      className="h-14 w-10 shrink-0 rounded object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-10 shrink-0 items-center justify-center rounded bg-neutral-200 text-neutral-400">
                      <Film className="h-4 w-4" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-semibold text-white">
                        {m.title}
                      </span>
                      <Badge variant="secondary" className="text-[11px]">
                        {m.releaseDate}
                      </Badge>
                      {m.language && (
                        <Badge variant="outline" className="text-[10px]">
                          {m.language}
                        </Badge>
                      )}
                      {m.alreadyExists && (
                        <Badge className="bg-emerald-100 text-[10px] text-emerald-800 hover:bg-emerald-100">
                          Already tracked
                        </Badge>
                      )}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#0b0d14]/90 px-5 py-3 backdrop-blur-xl">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-neutral-300">
            <input
              type="checkbox"
              checked={notifyFamily}
              onChange={(e) => setNotifyFamily(e.target.checked)}
              className="h-4 w-4 rounded border-white/25 bg-white/5 accent-indigo-500"
            />
            Notify family on import
          </label>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setOpen(false)}
            >
              Close
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={selectedCount === 0 || publishing}
              onClick={handlePublish}
              className="rounded-full bg-linear-to-r from-indigo-600 to-violet-600 px-4"
            >
              {publishing ? "Importing..." : `Import Selected (${selectedCount})`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
