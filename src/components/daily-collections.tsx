"use client";

import { useActionState, useState } from "react";
import { ChevronLeft, ChevronRight, Pencil } from "lucide-react";
import {
  addDailyCollectionAction,
  deleteDailyCollectionAction,
  updateDailyCollectionAction,
  type ActionState,
} from "@/app/actions";
import type { DailyCollection } from "@/lib/movies";
import { formatCrore, formatDate, toDateInputValue } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: ActionState = {};
const PAGE_SIZE = 8;

function EntryRow({
  movieId,
  entry,
}: {
  movieId: string;
  entry: DailyCollection;
}) {
  const [editing, setEditing] = useState(false);
  const [editState, editFormAction, editPending] = useActionState(
    updateDailyCollectionAction.bind(null, movieId, entry.id),
    initialState
  );

  if (editing) {
    return (
      <li className="py-2.5">
        <form action={editFormAction} className="space-y-2">
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-32 flex-1">
              <Label htmlFor={`date-${entry.id}`} className="text-xs text-neutral-500">
                Date
              </Label>
              <Input
                id={`date-${entry.id}`}
                name="date"
                type="date"
                required
                defaultValue={toDateInputValue(entry.date)}
                className="h-9 text-sm"
              />
            </div>
            <div className="min-w-28 flex-1">
              <Label htmlFor={`amount-${entry.id}`} className="text-xs text-neutral-500">
                Amount (Cr)
              </Label>
              <Input
                id={`amount-${entry.id}`}
                name="amount"
                type="number"
                step="0.01"
                min="0"
                required
                defaultValue={entry.amount}
                className="h-9 text-sm"
              />
            </div>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setEditing(false)}
                className="h-9 rounded-full px-3 text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={editPending}
                className="h-9 rounded-full bg-indigo-600 px-3 text-xs hover:bg-indigo-500"
              >
                {editPending ? "Saving…" : "Save"}
              </Button>
            </div>
          </div>
          {editState.error && <p className="text-xs text-red-600">{editState.error}</p>}
        </form>
      </li>
    );
  }

  return (
    <li className="flex items-center justify-between py-2">
      <div>
        <p className="text-sm font-medium text-neutral-200">{formatDate(entry.date)}</p>
        <p className="text-sm text-neutral-500">{formatCrore(entry.amount)}</p>
      </div>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setEditing(true)}
          aria-label={`Edit ${formatDate(entry.date)}`}
          className="h-7 rounded-full px-2 text-neutral-500 hover:text-indigo-600"
        >
          <Pencil className="h-3.5 w-3.5" />
        </Button>
        <form action={deleteDailyCollectionAction.bind(null, movieId, entry.id)}>
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="h-7 rounded-full px-2.5 text-xs font-medium text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            Remove
          </Button>
        </form>
      </div>
    </li>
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
  const [page, setPage] = useState(1);

  const total = entries.reduce((sum, entry) => sum + entry.amount, 0);
  const totalPages = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleEntries = entries.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="space-y-3 rounded-2xl border border-white/15 bg-white/4 p-6 backdrop-blur-xl shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">
          Daily Collections ({entries.length})
        </h2>
        {entries.length > 0 && (
          <span className="text-sm font-semibold text-emerald-700">
            {formatCrore(total)}
          </span>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="text-sm text-neutral-400">No daily collections logged yet.</p>
      ) : (
        <>
          <ul className="divide-y divide-neutral-100">
            {visibleEntries.map((entry) => (
              <EntryRow key={entry.id} movieId={movieId} entry={entry} />
            ))}
          </ul>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-neutral-100 pt-2 text-xs text-neutral-500">
              <span>
                Page {safePage} of {totalPages}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="h-7 rounded-full px-2"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="h-7 rounded-full px-2"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      <form
        action={formAction}
        className="grid grid-cols-1 gap-2 border-t border-neutral-100 pt-3 sm:flex sm:items-end"
      >
        <div className="flex-1 space-y-1">
          <Label htmlFor="date" className="text-xs text-neutral-600">
            Date
          </Label>
          <Input
            id="date"
            name="date"
            type="date"
            required
            defaultValue={toDateInputValue(new Date())}
            className="focus-visible:ring-indigo-500"
          />
        </div>
        <div className="flex-1 space-y-1">
          <Label htmlFor="amount" className="text-xs text-neutral-600">
            Collection (Cr)
          </Label>
          <Input
            id="amount"
            name="amount"
            type="number"
            step="0.01"
            min="0"
            required
            className="focus-visible:ring-indigo-500"
          />
        </div>
        <Button
          type="submit"
          disabled={pending}
          className="w-full shrink-0 bg-linear-to-r from-indigo-600 to-violet-600 shadow-sm hover:from-indigo-500 hover:to-violet-500 sm:w-auto"
        >
          {pending ? "Adding…" : "Add"}
        </Button>
      </form>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
    </div>
  );
}
