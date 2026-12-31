"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Film, Tv } from "lucide-react";

export interface OttMovieTile {
  id: string;
  title: string;
  posterUrl: string | null;
  providers: { name: string; logoUrl: string | null }[];
}

export function HomeOttHub({ movies }: { movies: OttMovieTile[] }) {
  const [selectedPlatform, setSelectedPlatform] = useState<string>("all");

  const platforms = useMemo(() => {
    const map = new Map<
      string,
      { name: string; logoUrl: string | null; count: number }
    >();
    for (const m of movies) {
      for (const p of m.providers) {
        const existing = map.get(p.name);
        if (existing) {
          existing.count += 1;
        } else {
          map.set(p.name, { name: p.name, logoUrl: p.logoUrl, count: 1 });
        }
      }
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [movies]);

  const filteredMovies = useMemo(() => {
    if (selectedPlatform === "all") return movies;
    return movies.filter((m) =>
      m.providers.some((p) => p.name === selectedPlatform)
    );
  }, [movies, selectedPlatform]);

  return (
    <section className="space-y-3.5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white sm:text-xl">
          <Tv className="h-5 w-5 text-cyan-400" />
          Streaming on OTT
        </h2>
        <Link
          href="/movies?status=ott"
          className="text-xs font-semibold text-cyan-400 hover:underline"
        >
          View all OTT →
        </Link>
      </div>

      {movies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-white/3 p-6 text-center text-xs text-neutral-400">
          No tracked movies are streaming on India OTT platforms yet.
        </div>
      ) : (
        <>
          {/* Branded OTT Platform Summary Tiles */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
            <button
              type="button"
              onClick={() => setSelectedPlatform("all")}
              className={`relative shrink-0 overflow-hidden rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                selectedPlatform === "all"
                  ? "border-cyan-400/50 text-white"
                  : "border-white/10 bg-white/5 text-neutral-300 hover:bg-white/10"
              }`}
            >
              {selectedPlatform === "all" && (
                <motion.span
                  layoutId="ott-platform-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  className="absolute inset-0 bg-linear-to-r from-indigo-500 to-cyan-500"
                />
              )}
              <span className="relative z-10">All OTT ({movies.length})</span>
            </button>
            {platforms.map((plat) => {
              const active = selectedPlatform === plat.name;
              return (
                <button
                  key={plat.name}
                  type="button"
                  onClick={() =>
                    setSelectedPlatform(active ? "all" : plat.name)
                  }
                  className={`relative flex shrink-0 items-center gap-2 overflow-hidden rounded-xl border px-3 py-1.5 text-left transition-colors ${
                    active
                      ? "border-cyan-400/60 text-cyan-100 ring-1 ring-cyan-400/40 backdrop-blur-xl"
                      : "border-white/15 bg-white/4 text-neutral-200 backdrop-blur-xl hover:bg-white/10"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="ott-platform-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 bg-cyan-500/25"
                    />
                  )}
                  {plat.logoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={plat.logoUrl}
                      alt={plat.name}
                      className="relative z-10 h-5 w-5 rounded-md object-cover"
                    />
                  )}
                  <span className="relative z-10 text-xs font-semibold">
                    {plat.count} on {plat.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Poster-Pure OTT Rail */}
          <div className="no-scrollbar flex gap-3 overflow-x-auto">
            {filteredMovies.map((m) => (
              <motion.div
                key={m.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                whileTap={{ scale: 0.97 }}
                className="shrink-0"
              >
                <Link
                  href={`/movies/${m.id}`}
                  className="group relative block aspect-2/3 w-32 overflow-hidden rounded-2xl border border-white/10 bg-[#121521] shadow-lg sm:w-36"
                >
                  {m.posterUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.posterUrl}
                      alt={m.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-neutral-900 text-neutral-500">
                      <Film className="h-6 w-6" />
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-black via-black/70 to-transparent p-2 pt-8">
                    <p className="truncate text-xs font-bold text-white">
                      {m.title}
                    </p>
                    <p className="truncate text-[10px] font-medium text-emerald-300">
                      {m.providers[0]?.name}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
