import Link from "next/link";
import { Database, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";

export default function AdminNotFoundPage() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="w-full max-w-md rounded-xl border-border bg-card shadow-sm text-center">
        <CardContent className="p-8 space-y-5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Database className="h-5 w-5" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <Badge variant="secondary" className="rounded-full font-mono text-xs">
              404 · STUDIO
            </Badge>
            <h1 className={TYPOGRAPHY.h3}>Studio module not found</h1>
            <p className={TYPOGRAPHY.bodySm}>
              This administrative route does not exist or has not been published yet.
            </p>
          </div>

          <Button asChild className="w-full rounded-full">
            <Link href={ROUTES.ADMIN.MASTER_DATA}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Return to Master Data
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
