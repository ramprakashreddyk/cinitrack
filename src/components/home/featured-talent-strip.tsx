"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ROUTES } from "@/config/routes";
import type { MovieRecord } from "@/services/client/movie.client";

interface FeaturedTalentStripProps {
  movies: MovieRecord[];
}

interface TalentItem {
  _id: string;
  name: string;
  roleLabel: "Director" | "Lead Star";
  filmCount: number;
}

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #4338CA, #1D4ED8)",
  "linear-gradient(135deg, #1D4ED8, #047857)",
  "linear-gradient(135deg, #BE123C, #6D28D9)",
  "linear-gradient(135deg, #6D28D9, #4338CA)",
  "linear-gradient(135deg, #047857, #1D4ED8)",
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "CT";
}

export function FeaturedTalentStrip({ movies }: FeaturedTalentStripProps) {
  const talent = useMemo(() => {
    const map = new Map<string, TalentItem>();

    const addEntry = (
      id: string | undefined,
      name: string | undefined,
      roleLabel: "Director" | "Lead Star"
    ) => {
      if (!id || !name) return;
      const existing = map.get(id);
      if (existing) {
        existing.filmCount += 1;
      } else {
        map.set(id, { _id: id, name, roleLabel, filmCount: 1 });
      }
    };

    for (const m of movies) {
      if (m.directors && m.directors.length > 0) {
        for (const d of m.directors) {
          addEntry(d._id, d.name, "Director");
        }
      } else if (m.director && typeof m.director === "object") {
        addEntry(m.director._id, m.director.name, "Director");
      }
      if (m.cast && m.cast.length > 0) {
        for (const c of m.cast.slice(0, 2)) {
          addEntry(c._id, c.name, "Lead Star");
        }
      } else if (m.leadActor && typeof m.leadActor === "object") {
        addEntry(m.leadActor._id, m.leadActor.name, "Lead Star");
      }
    }

    return Array.from(map.values())
      .sort((a, b) => b.filmCount - a.filmCount)
      .slice(0, 10);
  }, [movies]);

  if (talent.length === 0) return null;

  return (
    <section className="flex flex-col gap-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span
            className="font-mono text-xs uppercase tracking-widest"
            style={{ color: "var(--accent-violet)" }}
          >
            05 / Creators &amp; Icons
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-foreground sm:text-4xl">
            Directors &amp; Stars
          </h2>
        </div>

        <Link
          href={ROUTES.PUBLIC.PEOPLE}
          className="inline-flex items-center gap-1.5 font-sans text-sm font-semibold hover:underline"
          style={{ color: "var(--accent-indigo)" }}
        >
          <span>Explore All People</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
        {talent.map((person, idx) => {
          const isDirector = person.roleLabel === "Director";
          return (
            <Link
              key={person._id}
              href={ROUTES.PUBLIC.PERSON_PROFILE(person._id)}
              className="group surface-panel flex shrink-0 items-center gap-3.5 rounded-full py-2.5 pl-2.5 pr-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-md"
            >
              <span
                className="flex h-11 w-11 items-center justify-center rounded-full font-display text-sm font-bold text-white"
                style={{
                  background: AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length],
                }}
              >
                {getInitials(person.name)}
              </span>
              <div>
                <p className="font-sans text-sm font-semibold text-foreground">
                  {person.name}
                </p>
                <p
                  className="font-mono text-[11px]"
                  style={{
                    color: isDirector
                      ? "var(--accent-indigo)"
                      : "var(--accent-coral)",
                  }}
                >
                  {person.roleLabel} · {person.filmCount}{" "}
                  {person.filmCount === 1 ? "Film" : "Films"}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
