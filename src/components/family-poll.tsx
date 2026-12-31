"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Flame, Ticket, ThumbsUp, Tv } from "lucide-react";
import type { FamilyVotes, FamilyWatchStatus } from "@/lib/db/models/movie.model";

type VoteChoice = "mustWatch" | "good" | "waitOtt";
type WatchStatusChoice = "watched" | "planning";

const STORAGE_PREFIX = "cinetrack_vote_";
const WATCH_STORAGE_PREFIX = "cinetrack_watch_";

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
    activeClass: "border-rose-400/50 bg-rose-500/20 text-rose-300",
  },
  {
    key: "good",
    label: "Good",
    icon: ThumbsUp,
    activeClass: "border-emerald-400/50 bg-emerald-500/20 text-emerald-300",
  },
  {
    key: "waitOtt",
    label: "Wait for OTT",
    icon: Tv,
    activeClass: "border-indigo-400/50 bg-indigo-500/20 text-indigo-300",
  },
];

export function FamilyPoll({
  movieId,
  initialVotes,
  initialStatus = { watched: 0, planning: 0 },
}: {
  movieId: string;
  initialVotes: FamilyVotes;
  initialStatus?: FamilyWatchStatus;
}) {
  const [votes, setVotes] = useState<FamilyVotes>(initialVotes);
  const [myChoice, setMyChoice] = useState<VoteChoice | null>(null);
  const [watchStatus, setWatchStatus] = useState<FamilyWatchStatus>(initialStatus);
  const [myWatch, setMyWatch] = useState<WatchStatusChoice | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}${movieId}`);
      if (saved === "mustWatch" || saved === "good" || saved === "waitOtt") {
        setMyChoice(saved);
      }
      const savedWatch = localStorage.getItem(`${WATCH_STORAGE_PREFIX}${movieId}`);
      if (savedWatch === "watched" || savedWatch === "planning") {
        setMyWatch(savedWatch);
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

  async function handleWatchToggle(choice: WatchStatusChoice) {
    if (submitting) return;
    setSubmitting(true);
    const nextChoice = myWatch === choice ? null : choice;
    try {
      const res = await fetch(`/api/movies/${movieId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextChoice, previousStatus: myWatch }),
      });
      const data = (await res.json()) as { familyStatus?: FamilyWatchStatus };
      if (res.ok && data.familyStatus) {
        setWatchStatus(data.familyStatus);
        setMyWatch(nextChoice);
        if (nextChoice) {
          localStorage.setItem(`${WATCH_STORAGE_PREFIX}${movieId}`, nextChoice);
        } else {
          localStorage.removeItem(`${WATCH_STORAGE_PREFIX}${movieId}`);
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-white/15 bg-white/4 p-4 text-neutral-100 backdrop-blur-xl">
      {/* Watched / Going Soon Toggle */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">
            Family Watch Status
          </h3>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleWatchToggle("watched")}
            className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
              myWatch === "watched"
                ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400"
                : "border-white/10 bg-white/5 text-neutral-300 hover:bg-white/10"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Watched ({watchStatus.watched})
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleWatchToggle("planning")}
            className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
              myWatch === "planning"
                ? "border-amber-400/50 bg-amber-500/20 text-amber-300 ring-1 ring-amber-400"
                : "border-white/10 bg-white/5 text-neutral-300 hover:bg-white/10"
            }`}
          >
            <Ticket className="h-3.5 w-3.5" />
            Going Soon ({watchStatus.planning})
          </button>
        </div>
      </div>

      <div className="border-t border-white/10 pt-3">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white">
            Family Verdict Poll
          </h3>
          <span className="text-xs text-neutral-400">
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
                  : "border-white/10 bg-white/5 text-neutral-300 hover:bg-white/10"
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
    </div>
  );
}
