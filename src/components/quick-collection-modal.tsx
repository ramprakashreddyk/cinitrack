"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Plus, Trash2 } from "lucide-react";
import { getDayNumberFromRelease } from "@/lib/dates";
import { formatCrore, formatDate, toDateInputValue } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface DailyItem {
  id: string;
  date: string | Date;
  amount: number;
}

function toYmd(value: string | Date): string {
  const d = new Date(value);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function QuickCollectionModal({
  movieId,
  movieTitle,
  releaseDate,
  targetCollection: initialTarget = null,
  dailyCollections: initialDaily = [],
}: {
  movieId: string;
  movieTitle: string;
  releaseDate?: string | Date;
  targetCollection?: number | null;
  dailyCollections?: DailyItem[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const [entries, setEntries] = useState<
    { id: string; date: string; amount: number }[]
  >(() =>
    initialDaily.map((e) => ({
      id: e.id,
      date: toYmd(e.date),
      amount: e.amount,
    }))
  );
  const [targetInput, setTargetInput] = useState<string>(
    initialTarget != null ? String(initialTarget) : ""
  );
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    toDateInputValue(new Date())
  );
  const [amountInput, setAmountInput] = useState<string>(() => {
    const today = toDateInputValue(new Date());
    const found = initialDaily.find((e) => toYmd(e.date) === today);
    return found ? String(found.amount) : "";
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const relDateObj = useMemo(
    () => (releaseDate ? new Date(releaseDate) : null),
    [releaseDate]
  );

  const entryByDate = useMemo(() => {
    const map = new Map<string, { id: string; amount: number }>();
    for (const e of entries) {
      map.set(e.date, { id: e.id, amount: e.amount });
    }
    return map;
  }, [entries]);

  // Build quick day chips from Day 1 up to today (capped at 20 chips)
  const dayChips = useMemo(() => {
    if (!relDateObj) return [];
    const relUtc = Date.UTC(
      relDateObj.getUTCFullYear(),
      relDateObj.getUTCMonth(),
      relDateObj.getUTCDate()
    );
    const now = new Date();
    const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.floor((todayUtc - relUtc) / (1000 * 60 * 60 * 24));
    const count = Math.min(Math.max(diffDays + 1, 1), 20);

    const chips: { dayNum: number; dateYmd: string; amount: number | null }[] =
      [];
    for (let i = 0; i < count; i += 1) {
      const d = new Date(relUtc + i * 24 * 60 * 60 * 1000);
      const ymd = toYmd(d);
      const existing = entryByDate.get(ymd);
      chips.push({
        dayNum: i + 1,
        dateYmd: ymd,
        amount: existing ? existing.amount : null,
      });
    }
    return chips;
  }, [relDateObj, entryByDate]);

  const totalAchieved = useMemo(
    () => entries.reduce((sum, e) => sum + e.amount, 0),
    [entries]
  );
  const parsedTarget = targetInput.trim() ? Number(targetInput) : null;
  const recoveryPct =
    parsedTarget && parsedTarget > 0
      ? Math.round((totalAchieved / parsedTarget) * 100)
      : null;

  function selectDate(dateYmd: string) {
    setSelectedDate(dateYmd);
    const existing = entryByDate.get(dateYmd);
    setAmountInput(existing ? String(existing.amount) : "");
    setError(null);
    setSuccessMsg(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const payload: {
        date?: string;
        amount?: number;
        targetCollection?: number | null;
      } = {
        targetCollection:
          targetInput.trim() === "" ? null : Number(targetInput),
      };

      if (amountInput.trim() !== "") {
        payload.date = selectedDate;
        payload.amount = Number(amountInput);
      }

      const res = await fetch(`/api/movies/${movieId}/collections`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        error?: string;
        targetCollection?: number | null;
        dailyCollections?: { id: string; date: string; amount: number }[];
      };

      if (!res.ok) {
        setError(data.error || "Failed to save collection.");
        return;
      }

      if (data.dailyCollections) {
        setEntries(
          data.dailyCollections.map((d) => ({
            id: d.id,
            date: toYmd(d.date),
            amount: d.amount,
          }))
        );
      }
      if (data.targetCollection !== undefined) {
        setTargetInput(
          data.targetCollection != null ? String(data.targetCollection) : ""
        );
      }

      const dayNum =
        relDateObj && selectedDate
          ? getDayNumberFromRelease(relDateObj, new Date(selectedDate))
          : null;
      setSuccessMsg(
        amountInput.trim() !== ""
          ? `Saved ${dayNum ? `Day ${dayNum}` : selectedDate}: ₹${amountInput} Cr`
          : "Breakeven target updated!"
      );
      router.refresh();
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteEntry(entryId: string) {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/movies/${movieId}/collections`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entryId }),
      });
      if (res.ok) {
        setEntries((prev) => prev.filter((e) => e.id !== entryId));
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 rounded-full border-emerald-400/35 bg-emerald-500/15 px-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 hover:text-emerald-200"
        >
          <Plus className="mr-1 h-3 w-3" />
          Log ₹
        </Button>
      </DialogTrigger>

      <DialogContent className="flex max-h-[90vh] max-w-md flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-white/10 px-5 py-4">
          <DialogTitle className="truncate text-base text-white">
            Day-Wise Collection — {movieTitle}
          </DialogTitle>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
            <span>
              Total:{" "}
              <strong className="text-emerald-400">
                {formatCrore(totalAchieved)}
              </strong>
            </span>
            {parsedTarget != null && parsedTarget > 0 && (
              <>
                <span>•</span>
                <span>
                  Breakeven:{" "}
                  <strong className="text-neutral-200">
                    {formatCrore(parsedTarget)}
                  </strong>
                </span>
                {recoveryPct != null && (
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                      recoveryPct >= 100
                        ? "border-emerald-400/30 bg-emerald-500/20 text-emerald-300"
                        : "border-indigo-400/30 bg-indigo-500/20 text-indigo-300"
                    }`}
                  >
                    {recoveryPct >= 100
                      ? `Breakeven ✓ (${recoveryPct}%)`
                      : `${recoveryPct}% Recovered`}
                  </span>
                )}
              </>
            )}
          </div>
        </DialogHeader>

        <form onSubmit={handleSave} className="space-y-4 overflow-y-auto p-5">
          {/* Breakeven Target */}
          <div className="rounded-xl border border-white/12 bg-white/4 p-3 backdrop-blur-xl">
            <Label
              htmlFor={`target-${movieId}`}
              className="text-xs font-semibold text-neutral-300"
            >
              Theatrical Breakeven Target (Cr)
            </Label>
            <Input
              id={`target-${movieId}`}
              type="number"
              step="0.01"
              min="0"
              placeholder="e.g. 30"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              className="mt-1.5 h-9 border-white/15 bg-white/5 text-sm text-white placeholder:text-neutral-500"
            />
          </div>

          {/* Day-Wise Quick Chips */}
          {dayChips.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-neutral-300">
                Tap a day to log or update:
              </p>
              <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-5">
                {dayChips.map((chip) => {
                  const active = selectedDate === chip.dateYmd;
                  return (
                    <button
                      key={chip.dateYmd}
                      type="button"
                      onClick={() => selectDate(chip.dateYmd)}
                      className={`flex flex-col items-center rounded-xl border px-1.5 py-1.5 text-center transition-all active:scale-95 ${
                        active
                          ? "border-cyan-400/60 bg-indigo-500/25 text-white ring-1 ring-cyan-400/50"
                          : chip.amount != null
                            ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                            : "border-white/12 bg-white/4 text-neutral-400 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <span className="text-[10px] font-bold">
                        D{chip.dayNum}
                      </span>
                      <span className="text-[11px] font-semibold">
                        {chip.amount != null ? `₹${chip.amount}` : "—"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selected Date + Amount */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor={`quick-date-${movieId}`} className="text-xs text-neutral-300">
                Date
              </Label>
              <Input
                id={`quick-date-${movieId}`}
                type="date"
                value={selectedDate}
                onChange={(e) => selectDate(e.target.value)}
                className="h-9 border-white/15 bg-white/5 text-sm text-white"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor={`quick-amount-${movieId}`} className="text-xs text-neutral-300">
                Collection (Cr)
              </Label>
              <Input
                id={`quick-amount-${movieId}`}
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g. 8.50"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="h-9 border-white/15 bg-white/5 text-sm text-white placeholder:text-neutral-500"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-lg border border-rose-400/30 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
              {error}
            </p>
          )}
          {successMsg && (
            <p className="flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-xs font-medium text-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              {successMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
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
              type="submit"
              size="sm"
              disabled={saving}
              className="rounded-full bg-linear-to-r from-indigo-600 to-violet-600 px-4 text-white hover:from-indigo-500 hover:to-violet-500"
            >
              {saving ? (
                <>
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : entryByDate.has(selectedDate) && amountInput.trim() !== "" ? (
                "Update Day"
              ) : (
                "Save Collection"
              )}
            </Button>
          </div>

          {/* Logged History inside modal */}
          {entries.length > 0 && (
            <div className="border-t border-white/10 pt-3">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
                Logged Days ({entries.length})
              </p>
              <div className="max-h-36 space-y-1.5 overflow-y-auto">
                {entries.map((e) => {
                  const dayNum = relDateObj
                    ? getDayNumberFromRelease(relDateObj, new Date(e.date))
                    : null;
                  return (
                    <div
                      key={e.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/4 px-3 py-2 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => selectDate(e.date)}
                        className="flex items-center gap-2 text-left hover:text-cyan-300"
                      >
                        {dayNum != null && (
                          <span className="rounded bg-indigo-500/25 px-1.5 py-0.5 text-[10px] font-bold text-indigo-300">
                            D{dayNum}
                          </span>
                        )}
                        <span className="text-neutral-300">
                          {formatDate(e.date)}
                        </span>
                      </button>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-emerald-400">
                          {formatCrore(e.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteEntry(e.id)}
                          title="Delete entry"
                          className="text-neutral-400 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </form>
      </DialogContent>
    </Dialog>
  );
}
