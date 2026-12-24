"use client";

import { useActionState } from "react";
import type { ActionState } from "@/app/actions";

const initialState: ActionState = {};

export interface EntityItem {
  id: string;
  name: string;
}

type BoundAction = (state: ActionState, formData: FormData) => Promise<ActionState>;

function EntityRow({ item, deleteAction }: { item: EntityItem; deleteAction: BoundAction }) {
  const [state, formAction, pending] = useActionState(deleteAction, initialState);

  return (
    <li className="rounded-xl border border-neutral-200 bg-white px-4 py-3 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-sm font-medium text-neutral-800">{item.name}</span>
        <form action={formAction}>
          <button
            type="submit"
            disabled={pending}
            className="shrink-0 rounded-full px-2.5 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
          >
            Remove
          </button>
        </form>
      </div>
      {state.error && <p className="mt-1 text-xs text-red-600">{state.error}</p>}
    </li>
  );
}

export function EntityManager({
  label,
  fieldLabel,
  items,
  addAction,
  deleteAction,
}: {
  label: string;
  fieldLabel: string;
  items: EntityItem[];
  addAction: BoundAction;
  deleteAction: (id: string) => BoundAction;
}) {
  const [state, formAction, pending] = useActionState(addAction, initialState);

  return (
    <div className="space-y-6">
      <form
        action={formAction}
        className="flex items-end gap-2 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm"
      >
        <div className="flex-1">
          <label htmlFor="name" className="mb-1 block text-sm font-medium text-neutral-700">
            {fieldLabel}
          </label>
          <input
            id="name"
            name="name"
            required
            autoComplete="off"
            className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-base outline-none transition-colors focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900"
          />
        </div>
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-neutral-700 disabled:opacity-60"
        >
          {pending ? "Adding…" : "Add"}
        </button>
      </form>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-300 bg-white/50 p-8 text-center text-sm text-neutral-500">
          No {label.toLowerCase()} added yet.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <EntityRow key={item.id} item={item} deleteAction={deleteAction(item.id)} />
          ))}
        </ul>
      )}
    </div>
  );
}
