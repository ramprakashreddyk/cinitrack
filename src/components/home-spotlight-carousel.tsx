"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { Clock, Flame, Star } from "lucide-react";
import { LivePulseDot } from "@/components/motion-primitives";
import { formatCrore, formatDate } from "@/lib/format";
import { QuickCollectionModal } from "@/components/quick-collection-modal";
import { TrailerModal } from "@/components/trailer-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface SpotlightMovieItem {
  id: string;
  title: string;
  releaseDate: string;
  language: string | null;
  certification: string | null;
  tmdbRating: number | null;
  tagline: string | null;
  overview: string | null;
  runtime: number | null;
  director: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  trailerKey: string | null;
  targetCollection: number | null;
  achievedCollection: number | null;
  dailyCollections: { id: string; date: string; amount: number }[];
}

const AMBIENT_MOODS = [
  {
    glow: "rgba(99, 102, 241, 0.28), rgba(6, 182, 212, 0.16)", // Indigo -> Cyan Aurora
    ring: "border-cyan-400 bg-cyan-500/15 ring-cyan-400/50",
    badge: "bg-linear-to-r from-indigo-500 to-cyan-500 text-white",
    border: "border-indigo-400/30",
  },
  {
    glow: "rgba(139, 92, 246, 0.28), rgba(236, 72, 153, 0.14)", // Violet -> Magenta
    ring: "border-violet-400 bg-violet-500/15 ring-violet-400/50",
    badge: "bg-linear-to-r from-violet-500 to-fuchsia-500 text-white",
    border: "border-violet-400/30",
  },
  {
    glow: "rgba(16, 185, 129, 0.26), rgba(56, 189, 248, 0.16)", // Emerald -> Sky
    ring: "border-emerald-400 bg-emerald-500/15 ring-emerald-400/50",
    badge: "bg-linear-to-r from-emerald-400 to-cyan-400 text-slate-950",
    border: "border-emerald-400/30",
  },
  {
    glow: "rgba(56, 189, 248, 0.26), rgba(99, 102, 241, 0.18)", // Sky -> Indigo
    ring: "border-sky-400 bg-sky-500/15 ring-sky-400/50",
    badge: "bg-linear-to-r from-sky-400 to-indigo-500 text-white",
    border: "border-sky-400/30",
  },
  {
    glow: "rgba(245, 158, 11, 0.22), rgba(139, 92, 246, 0.18)", // Amber -> Violet
    ring: "border-amber-400 bg-amber-500/15 ring-amber-400/50",
    badge: "bg-linear-to-r from-amber-400 to-orange-500 text-zinc-950",
    border: "border-amber-400/30",
  },
];

export function HomeSpotlightCarousel({
  movies,
  loggedIn,
}: {
  movies: SpotlightMovieItem[];
  loggedIn: boolean;
}) {
  const [index, setIndex] = useState(0);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const backdropY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);

  if (movies.length === 0) return null;

  const current = movies[index % movies.length];
  const mood = AMBIENT_MOODS[index % AMBIENT_MOODS.length];

  return (
    <>
      {/* Dynamic Page-Top Aurora Gradient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[540px] transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse 90% 65% at 50% 0%, ${mood.glow.split(",")[0]}, ${mood.glow.split(",")[1] ?? "transparent"} 55%, transparent 80%)`,
        }}
      />

      <div
        ref={heroRef}
        className={`relative -mx-3.5 overflow-hidden border-y bg-white/4 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-2xl transition-colors duration-700 sm:mx-0 sm:rounded-3xl sm:border sm:shadow-2xl sm:shadow-indigo-950/40 ${mood.border}`}
      >
      {/* Full-Bleed Morphing Backdrop with Scroll Parallax */}
      <motion.div style={{ y: backdropY }} className="pointer-events-none absolute inset-0">
      <AnimatePresence mode="wait">
        {current.backdropUrl ? (
          <motion.img
            key={`backdrop-${current.id}`}
            src={current.backdropUrl}
            alt=""
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 0.45, scale: 1.02 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <motion.div
            key={`backdrop-fallback-${current.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 bg-linear-to-br from-amber-950/50 via-[#09090B] to-rose-950/40"
          />
        )}
      </AnimatePresence>
      </motion.div>
      <div className="absolute inset-0 bg-linear-to-r from-[#09090B] via-[#09090B]/75 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-t from-[#09090B] via-[#09090B]/25 to-transparent" />

      {/* Main Hero Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-row items-end gap-4 px-4 pb-4 pt-6 sm:items-center sm:gap-7 sm:p-7"
        >
        <Link
          href={`/movies/${current.id}`}
          className="h-36 w-24 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-neutral-900 shadow-2xl sm:h-48 sm:w-32 sm:rounded-2xl"
        >
          {current.posterUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={current.posterUrl}
              alt={current.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col justify-between bg-linear-to-br from-indigo-900 to-slate-950 p-3 text-white">
              <span className="text-[10px] uppercase tracking-wider text-white/60">
                {current.language ?? "Cinema"}
              </span>
              <span className="line-clamp-3 text-sm font-bold leading-snug">
                {current.title}
              </span>
              <span className="text-[10px] text-white/50">Spotlight</span>
            </div>
          )}
        </Link>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge className={`gap-1.5 text-[10px] font-bold sm:text-[11px] ${mood.badge}`}>
              <LivePulseDot colorClass="bg-rose-400" ringClass="bg-rose-400/60" />
              <Flame className="h-3 w-3" />
              Now Playing
            </Badge>
            {current.language && (
              <Badge
                variant="outline"
                className="border-white/25 text-[10px] text-neutral-200 sm:text-[11px]"
              >
                {current.language}
              </Badge>
            )}
            {current.certification && (
              <span className="rounded border border-white/30 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-200">
                {current.certification}
              </span>
            )}
            {current.tmdbRating != null && current.tmdbRating > 0 && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                {current.tmdbRating.toFixed(1)}
              </span>
            )}
          </div>

          <Link
            href={`/movies/${current.id}`}
            className="block truncate text-xl font-extrabold tracking-tight text-white hover:text-[#F5C451] sm:text-3xl"
          >
            {current.title}
          </Link>

          {current.tagline ? (
            <p className="line-clamp-1 text-xs italic text-neutral-300 sm:text-sm">
              &ldquo;{current.tagline}&rdquo;
            </p>
          ) : current.overview ? (
            <p className="line-clamp-2 max-w-2xl text-xs text-neutral-300 sm:text-sm">
              {current.overview}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-neutral-300 sm:text-xs">
            <span>{formatDate(current.releaseDate)}</span>
            {current.runtime != null && current.runtime > 0 && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {Math.floor(current.runtime / 60)}h {current.runtime % 60}m
              </span>
            )}
            {current.achievedCollection != null && (
              <span className="font-semibold text-emerald-300">
                Gross: {formatCrore(current.achievedCollection)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {current.trailerKey && (
              <TrailerModal
                trailerKey={current.trailerKey}
                movieTitle={current.title}
                variant="hero"
              />
            )}
            <Button
              asChild
              size="sm"
              variant="secondary"
              className="h-8 rounded-full bg-white/15 px-3 text-xs text-white hover:bg-white/25"
            >
              <Link href={`/movies/${current.id}`}>Details →</Link>
            </Button>
            {loggedIn && (
              <QuickCollectionModal
                movieId={current.id}
                movieTitle={current.title}
                releaseDate={current.releaseDate}
                targetCollection={current.targetCollection}
                dailyCollections={current.dailyCollections}
              />
            )}
          </div>
        </div>
        </motion.div>
      </AnimatePresence>

      {/* Horizontal Mini-Poster Switcher */}
      {movies.length > 1 && (
        <div className="no-scrollbar relative flex items-center gap-2 overflow-x-auto border-t border-white/12 bg-black/25 px-4 py-2.5 backdrop-blur-xl">
          {movies.map((m, i) => {
            const active = i === index;
            return (
              <motion.button
                key={m.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => setIndex(i)}
                className={`group flex shrink-0 items-center gap-2 rounded-xl border p-1 pr-2.5 text-left transition-all ${
                  active
                    ? `${mood.ring} ring-1`
                    : "border-white/10 bg-white/5 opacity-70 hover:opacity-100"
                }`}
              >
                <div className="h-10 w-7 shrink-0 overflow-hidden rounded-lg bg-neutral-900">
                  {m.posterUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.posterUrl}
                      alt={m.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-indigo-950 text-[9px] font-bold text-white">
                      {m.title.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>
                <span className="max-w-24 truncate text-[11px] font-semibold text-white">
                  {m.title}
                </span>
              </motion.button>
            );
          })}
        </div>
      )}
      </div>
    </>
  );
}
