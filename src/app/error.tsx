"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";

export default function RootErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("[ROOT_ERROR_BOUNDARY]", error);
  }, [error]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
      <Card className="w-full max-w-md rounded-xl border-border bg-card shadow-sm text-center">
        <CardContent className="p-8 space-y-5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/15 text-destructive">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h1 className={TYPOGRAPHY.h3}>Something went wrong</h1>
            <p className={TYPOGRAPHY.bodySm}>
              An unexpected error occurred while loading this page.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button onClick={reset} className="flex-1 rounded-full">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Try Again
            </Button>
            <Button asChild variant="outline" className="flex-1 rounded-full">
              <Link href={ROUTES.PUBLIC.HOME}>Go Home</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
