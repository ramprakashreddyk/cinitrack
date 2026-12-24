"use client";

import { useEffect } from "react";

export default function RootErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[ROOT_ERROR_BOUNDARY]", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-sm space-y-4 pt-12 text-center">
      <h1 className="text-xl font-bold">Something went wrong</h1>
      <p className="text-sm text-neutral-500">
        An unexpected error occurred while loading this page.
      </p>
      <button
        onClick={reset}
        className="rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white active:bg-neutral-800"
      >
        Try again
      </button>
    </div>
  );
}
