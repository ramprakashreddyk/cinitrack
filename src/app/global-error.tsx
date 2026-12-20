"use client";

import { Button } from "@/components/ui/button";
import { TYPOGRAPHY } from "@/constants/typography";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-background text-foreground p-6 antialiased">
        <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-center shadow-sm space-y-4">
          <h1 className={TYPOGRAPHY.h3}>Application Error</h1>
          <p className={TYPOGRAPHY.bodySm}>
            A critical error occurred. Please reload to recover.
          </p>
          <Button onClick={reset} className="rounded-full px-6">
            Reload Application
          </Button>
        </div>
      </body>
    </html>
  );
}
