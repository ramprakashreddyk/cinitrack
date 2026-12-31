"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Film, Loader2, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface SearchResults {
  movies: {
    id: string;
    title: string;
    posterUrl: string | null;
    releaseDate: string | null;
    language: string | null;
  }[];
  people: { id: string; name: string; photoUrl: string | null }[];
  studios: { id: string; name: string }[];
}

export function GlobalSearchModal() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResults>({
    movies: [],
    people: [],
    studios: [],
  });

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          { cache: "no-store" }
        );
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as SearchResults;
        if (!cancelled) {
          setResults(data);
        }
      } catch {
        // Ignore transient network errors
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 200);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const hasAnyResults =
    results.movies.length > 0 ||
    results.people.length > 0 ||
    results.studios.length > 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Search movies, people, and studios"
          className="h-9 w-9 shrink-0 rounded-full text-neutral-300 hover:bg-white/10 hover:text-white"
        >
          <Search className="h-4 w-4" />
        </Button>
      </DialogTrigger>

      <DialogContent className="flex max-h-[85vh] max-w-lg flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-white/10 px-4 py-3">
          <DialogTitle className="sr-only">Quick Search</DialogTitle>
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-neutral-400" />
            <Input
              autoFocus
              value={query}
              onChange={(e) => {
                const next = e.target.value;
                setQuery(next);
                if (next.trim().length < 2) {
                  setResults({ movies: [], people: [], studios: [] });
                  setLoading(false);
                }
              }}
              placeholder="Search movies, actors, directors, studios..."
              className="h-10 border-white/15 bg-white/5 pl-9 pr-9 text-sm text-white placeholder:text-neutral-500"
            />
            {loading && (
              <Loader2 className="absolute right-3 h-4 w-4 animate-spin text-cyan-400" />
            )}
          </div>
        </DialogHeader>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {query.trim().length < 2 ? (
            <p className="py-8 text-center text-xs text-neutral-400">
              Type at least 2 characters to jump to any movie, person, or studio.
            </p>
          ) : !loading && !hasAnyResults ? (
            <p className="py-8 text-center text-xs text-neutral-400">
              No matches found for &ldquo;{query.trim()}&rdquo;.
            </p>
          ) : (
            <>
              {results.movies.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    Movies
                  </p>
                  <div className="space-y-1">
                    {results.movies.map((m) => (
                      <Link
                        key={m.id}
                        href={`/movies/${m.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/4 px-3 py-2 transition-colors hover:bg-white/10"
                      >
                        {m.posterUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={m.posterUrl}
                            alt={m.title}
                            className="h-10 w-7 shrink-0 rounded object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-7 shrink-0 items-center justify-center rounded bg-white/10 text-neutral-400">
                            <Film className="h-3.5 w-3.5" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-white">
                            {m.title}
                          </p>
                          <p className="truncate text-[11px] text-neutral-400">
                            {[
                              m.language,
                              m.releaseDate
                                ? new Date(m.releaseDate).getUTCFullYear()
                                : null,
                            ]
                              .filter(Boolean)
                              .join(" • ")}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.people.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    People
                  </p>
                  <div className="space-y-1">
                    {results.people.map((p) => (
                      <Link
                        key={p.id}
                        href={`/people/${p.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/4 px-3 py-2 transition-colors hover:bg-white/10"
                      >
                        {p.photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={p.photoUrl}
                            alt={p.name}
                            className="h-8 w-8 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-indigo-300">
                            <User className="h-4 w-4" />
                          </div>
                        )}
                        <span className="truncate text-sm font-medium text-white">
                          {p.name}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.studios.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    Studios
                  </p>
                  <div className="space-y-1">
                    {results.studios.map((s) => (
                      <Link
                        key={s.id}
                        href={`/studios/${s.id}`}
                        onClick={() => setOpen(false)}
                        className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/4 px-3 py-2 transition-colors hover:bg-white/10"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cyan-500/20 text-cyan-300">
                          <Building2 className="h-4 w-4" />
                        </div>
                        <span className="truncate text-sm font-medium text-white">
                          {s.name}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
