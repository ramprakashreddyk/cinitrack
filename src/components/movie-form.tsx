"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { ActionState } from "@/app/actions";
import type { Movie } from "@/lib/movies";
import type { EntityItem } from "@/components/entity-manager";
import { toDateInputValue } from "@/lib/format";

const initialState: ActionState = {};

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required,
  step,
  min,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  type?: string;
  required?: boolean;
  step?: string;
  min?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-neutral-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue}
        required={required}
        step={step}
        min={min}
        className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-base outline-none transition-colors focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900"
      />
    </div>
  );
}

function SelectField({
  label,
  name,
  options,
  defaultValue,
  manageHref,
}: {
  label: string;
  name: string;
  options: EntityItem[];
  defaultValue?: string | null;
  manageHref: string;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label htmlFor={name} className="block text-sm font-medium text-neutral-700">
          {label}
        </label>
        <Link
          href={manageHref}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium text-neutral-500 underline-offset-2 hover:text-neutral-900 hover:underline"
        >
          + New
        </Link>
      </div>
      <select
        id={name}
        name={name}
        defaultValue={defaultValue ?? ""}
        className="w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base outline-none transition-colors focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900"
      >
        <option value="">— None —</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export function MovieForm({
  action,
  movie,
  people,
  productionHouses,
  submitLabel,
}: {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  movie?: Movie;
  people: EntityItem[];
  productionHouses: EntityItem[];
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <Field label="Movie name" name="title" defaultValue={movie?.title} required />
      <Field
        label="Release date"
        name="releaseDate"
        type="date"
        defaultValue={movie ? toDateInputValue(movie.releaseDate) : undefined}
        required
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Actor"
          name="actorId"
          options={people}
          defaultValue={movie?.actorId}
          manageHref="/people"
        />
        <SelectField
          label="Actress"
          name="actressId"
          options={people}
          defaultValue={movie?.actressId}
          manageHref="/people"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Director"
          name="directorId"
          options={people}
          defaultValue={movie?.directorId}
          manageHref="/people"
        />
        <SelectField
          label="Production house"
          name="productionHouseId"
          options={productionHouses}
          defaultValue={movie?.productionHouseId}
          manageHref="/production-houses"
        />
      </div>
      <Field
        label="Target (Cr)"
        name="targetCollection"
        type="number"
        step="0.01"
        min="0"
        defaultValue={movie?.targetCollection?.toString()}
      />

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-neutral-900 px-4 py-3 text-base font-medium text-white transition-colors hover:bg-neutral-700 disabled:opacity-60"
      >
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
