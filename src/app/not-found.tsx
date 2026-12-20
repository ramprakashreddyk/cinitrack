import Link from "next/link";
import { Film, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";

export default function NotFoundPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
      <Card className="w-full max-w-md rounded-xl border-border bg-card shadow-sm text-center">
        <CardContent className="p-8 space-y-5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Film className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <Badge variant="secondary" className="rounded-full font-mono text-xs">
              404 · NOT FOUND
            </Badge>
            <h1 className={TYPOGRAPHY.h2}>Scene not found</h1>
            <p className={TYPOGRAPHY.bodySm}>
              The page you are looking for does not exist or has been moved.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button asChild className="flex-1 rounded-full">
              <Link href={ROUTES.PUBLIC.HOME}>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Home
              </Link>
            </Button>
            <Button asChild variant="outline" className="flex-1 rounded-full">
              <Link href={ROUTES.PUBLIC.MOVIES}>Browse Movies</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
