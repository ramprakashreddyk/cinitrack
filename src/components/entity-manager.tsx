"use client";

import { useActionState } from "react";
import type { ActionState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: ActionState = {};

export interface EntityItem {
  id: string;
  name: string;
}

type BoundAction = (state: ActionState, formData: FormData) => Promise<ActionState>;

function EntityRow({
  item,
  deleteAction,
}: {
  item: EntityItem;
  deleteAction: (id: string, state: ActionState, formData: FormData) => Promise<ActionState>;
}) {
  const [state, formAction, pending] = useActionState(deleteAction.bind(null, item.id), initialState);

  return (
    <li>
      <Card className="transition-colors hover:border-indigo-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-medium text-neutral-800">{item.name}</span>
            <form action={formAction}>
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                disabled={pending}
                className="shrink-0 rounded-full text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                Remove
              </Button>
            </form>
          </div>
          {state.error && <p className="mt-1 text-xs text-red-600">{state.error}</p>}
        </CardContent>
      </Card>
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
  deleteAction: (id: string, state: ActionState, formData: FormData) => Promise<ActionState>;
}) {
  const [state, formAction, pending] = useActionState(addAction, initialState);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <form action={formAction} className="flex items-end gap-2">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="name">{fieldLabel}</Label>
              <Input
                id="name"
                name="name"
                required
                autoComplete="off"
                className="focus-visible:ring-indigo-500"
              />
            </div>
            <Button
              type="submit"
              disabled={pending}
              className="shrink-0 bg-linear-to-r from-indigo-600 to-violet-600 shadow-sm shadow-indigo-900/20 hover:from-indigo-500 hover:to-violet-500"
            >
              {pending ? "Adding…" : "Add"}
            </Button>
          </form>
        </CardContent>
      </Card>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-300 bg-white/50 p-8 text-center text-sm text-neutral-500">
          No {label.toLowerCase()} added yet.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <EntityRow key={item.id} item={item} deleteAction={deleteAction} />
          ))}
        </ul>
      )}
    </div>
  );
}
