import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { TYPOGRAPHY } from "@/constants/typography";

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 bg-background">
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>

      <Card className="w-full max-w-lg shadow-xl border-border bg-card">
        <CardHeader className="space-y-2">
          <div className="flex items-center justify-between">
            <Badge variant="accent">V1.0 Architecture</Badge>
            <span className={TYPOGRAPHY.meta}>Global Cinema Network</span>
          </div>
          <CardTitle className={TYPOGRAPHY.h1}>CineTrack</CardTitle>
          <CardDescription className={TYPOGRAPHY.bodySm}>
            Global Movie Discovery &amp; Management Platform built on Next.js, shadcn/ui, and MongoDB Atlas.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="rounded-lg border border-border bg-muted/50 p-4 space-y-1">
            <p className={TYPOGRAPHY.label}>Design System Verification</p>
            <p className={TYPOGRAPHY.bodyXs}>
              Zero hardcoded colors. Zero arbitrary text sizes. Dynamic Light and Dark modes.
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button variant="default" className="w-full sm:w-auto flex-1">
            Explore Movies
          </Button>
          <Button variant="outline" className="w-full sm:w-auto flex-1">
            Admin Studio
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
