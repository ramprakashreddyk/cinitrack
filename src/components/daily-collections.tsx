"use client";

import { useActionState } from "react";
import {
  addDailyCollectionAction,
  deleteDailyCollectionAction,
  type ActionState,
} from "@/app/actions";
import type { DailyCollection } from "@/lib/movies";
import { formatCrore, formatDate, toDateInputValue } from "@/lib/format";

const initialState: ActionState = {};

function DeleteEntryButton({ movieId, entryId }: { movieId: string; entryId: string }) {
  return (
    <form action={deleteDailyCollectionAction.bind(null, movieId, entryId)}>
      <button
        type="submit"
        className="rounded-full px-2.5 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
      >
        Remove
      </button>
    </form>
  );
}

export function DailyCollections({
  movieId,
  entries,
}: {
  movieId: string;
  entries: DailyCollection[];
}) {
  const boundAction = addDailyCollectionAction.bind(null, movieId);
  const [state, formAction, pending] = useActionState(boundAction, initialState);

  const total = entries.reduce((sum, entry) => sum + entry.amount, 0);

  return (
    <div className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Daily Collections</h2>
        {entries.length > 0 && (
          <span className="text-sm font-semibold text-emerald-700">{formatCrore(total)}</span>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-neutral-400">No daily collections logged yet.</p>
      ) : (
        <ul className="divide-y divide-neutral-100">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-neutral-800">{formatDate(entry.date)}</p>
                <p className="text-sm text-neutral-500">{formatCrore(entry.amount)}</p>
              </div>
              <DeleteEntryButton movieId={movieId} entryId={entry.id} />
            </li>
          ))}
        </ul>
      )}

      <form action={formAction} className="flex items-end gap-2 border-t border-neutral-100 pt-3">
        <div className="flex-1">
          <label htmlFor="date" className="mb-1 block text-xs font-medium text-neutral-600">
            Date
          </label>
          <input
            id="date"
            name="date"
            type="date"
            required
            defaultValue={toDateInputValue(new Date())}
            className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 text-sm outline-none transition-colors focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900"
          />
        </div>
        <div className="flex-1">
          <label htmlFor="amount" className="mb-1 block text-xs font-medium text-neutral-600">
            Collection (Cr)
          </label>
          <input
            id="amount"
            name="amount"
            type="number"
            step="0.01"
            min="0"
            required
            className="w-full rounded-xl border border-neutral-300 px-3 py-2.5 text-sm outline-none transition-colors focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900"
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-neutral-700 disabled:opacity-60"
        >
          {pending ? "Adding…" : "Add"}
        </button>
      </form>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
    </div>
  );
}
