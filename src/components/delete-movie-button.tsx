"use client";

import { deleteMovieAction } from "@/app/actions";

export function DeleteMovieButton({ id }: { id: string }) {
  return (
    <form
      action={deleteMovieAction.bind(null, id)}
      onSubmit={(event) => {
        if (!confirm("Delete this movie? This cannot be undone.")) {
          event.preventDefault();
        }
      }}
    >
      <button
        type="submit"
        className="w-full rounded-xl border border-red-300 px-4 py-3 text-base font-medium text-red-600 transition-colors hover:bg-red-50"
      >
        Delete movie
      </button>
    </form>
  );
}
