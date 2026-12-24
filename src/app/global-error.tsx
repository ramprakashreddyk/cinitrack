"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center p-6 antialiased">
        <div className="w-full max-w-sm space-y-4 text-center">
          <h1 className="text-xl font-bold">Application error</h1>
          <p className="text-sm text-neutral-500">
            A critical error occurred. Please reload to recover.
          </p>
          <button
            onClick={reset}
            className="rounded-xl bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white active:bg-neutral-800"
          >
            Reload
          </button>
        </div>
      </body>
    </html>
  );
}
