"use client";

import { useEffect, useState } from "react";
import { Flame, ThumbsUp, Tv } from "lucide-react";
import type { FamilyVotes } from "@/lib/db/models/movie.model";

type VoteChoice = "mustWatch" | "good" | "waitOtt";

const STORAGE_PREFIX = "cinetrack_vote_";

const OPTIONS: {
  key: VoteChoice;
  label: string;
  icon: typeof Flame;
  activeClass: string;
}[] = [
  {
    key: "mustWatch",
    label: "Must Watch",
    icon: Flame,
    activeClass: "border-rose-300 bg-rose-50 text-rose-700",
  },
  {
    key: "good",
    label: "Good",
    icon: ThumbsUp,
    activeClass: "border-emerald-300 bg-emerald-50 text-emerald-700",
  },
  {
    key: "waitOtt",
    label: "Wait for OTT",
    icon: Tv,
    activeClass: "border-indigo-300 bg-indigo-50 text-indigo-700",
  },
];

export function FamilyPoll({
  movieId,
  initialVotes,
}: {
  movieId: string;
  initialVotes: FamilyVotes;
}) {
  const [votes, setVotes] = useState<FamilyVotes>(initialVotes);
  const [myChoice, setMyChoice] = useState<VoteChoice | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}${movieId}`);
      if (saved === "mustWatch" || saved === "good" || saved === "waitOtt") {
        setMyChoice(saved);
      }
    }, 0);
    return () => clearTimeout(t);
  }, [movieId]);

  const totalVotes = votes.mustWatch + votes.good + votes.waitOtt;

  async function handleVote(choice: VoteChoice) {
    if (submitting || choice === myChoice) return;
    setSubmitting(true);
    const prevChoice = myChoice;
    try {
      const res = await fetch(`/api/movies/${movieId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ choice, previousChoice: prevChoice }),
      });
      const data = (await res.json()) as { familyVotes?: FamilyVotes };
      if (res.ok && data.familyVotes) {
        setVotes(data.familyVotes);
        setMyChoice(choice);
        localStorage.setItem(`${STORAGE_PREFIX}${movieId}`, choice);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-xl border border-neutral-200/80 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-neutral-900">
          Family Verdict Poll
        </h3>
        <span className="text-xs text-neutral-500">
          {totalVotes} {totalVotes === 1 ? "vote" : "votes"}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const active = myChoice === opt.key;
          const count = votes[opt.key];
          const pct =
            totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;

          return (
            <button
              key={opt.key}
              type="button"
              disabled={submitting}
              onClick={() => handleVote(opt.key)}
              className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-center transition-all ${
                active
                  ? `${opt.activeClass} ring-1 ring-current`
                  : "border-neutral-200 bg-neutral-50/70 text-neutral-700 hover:bg-neutral-100"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="text-xs font-semibold">{opt.label}</span>
              <span className="text-[11px] opacity-75">
                {count} {totalVotes > 0 ? `(${pct}%)` : ""}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
