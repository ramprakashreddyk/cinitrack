import Link from "next/link";
import { ArrowLeft, Film } from "lucide-react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";

interface AuthShellProps {
  badgeText: string;
  editorialTitle: string;
  editorialDescription: string;
  heading: string;
  subheading: string;
  routeLabel: string;
  footerPrompt?: React.ReactNode;
  children: React.ReactNode;
}

export function AuthShell({
  badgeText,
  editorialTitle,
  editorialDescription,
  heading,
  subheading,
  routeLabel,
  footerPrompt,
  children,
}: AuthShellProps) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-background text-foreground">
      {/* Left Editorial Cinema Panel (Solid/Gradient Theme Backdrop) */}
      <aside className="relative hidden lg:flex lg:col-span-6 flex-col justify-between p-8 xl:p-12 overflow-hidden bg-editorial text-editorial-foreground">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-editorial to-accent/15 pointer-events-none" />

        <Link href={ROUTES.PUBLIC.HOME} className="relative z-10 flex items-center gap-2.5 w-fit">
          <span className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-sm">
            <Film className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className={TYPOGRAPHY.h4}>CineTrack</span>
        </Link>

        <div className="relative z-10 max-w-lg flex flex-col gap-4">
          <Badge
            variant="outline"
            className="w-fit rounded-full px-3 py-1 font-mono text-xs tracking-wider border-editorial-foreground/25 bg-editorial-foreground/10 text-editorial-foreground"
          >
            {badgeText}
          </Badge>
          <h2 className="text-3xl xl:text-4xl font-bold tracking-tight leading-tight text-editorial-foreground">
            {editorialTitle}
          </h2>
          <p className="text-base leading-relaxed text-editorial-foreground/80">
            {editorialDescription}
          </p>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="lg:col-span-6 flex flex-col justify-between px-6 py-8 sm:px-10">
        <div className="flex items-center justify-between gap-4">
          <Link href={ROUTES.PUBLIC.HOME} className="lg:hidden flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
              <Film className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className={TYPOGRAPHY.h4}>CineTrack</span>
          </Link>

          <div className="flex items-center gap-3 ml-auto">
            <Link
              href={ROUTES.PUBLIC.HOME}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Discovery
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <h1 className={TYPOGRAPHY.h2}>{heading}</h1>
            <p className={TYPOGRAPHY.bodySm}>{subheading}</p>
          </div>

          {children}

          {footerPrompt && (
            <div className="text-center text-sm text-muted-foreground">
              {footerPrompt}
            </div>
          )}
        </div>

        <div className="text-center font-mono text-xs text-muted-foreground">
          CineTrack · {routeLabel}
        </div>
      </main>
    </div>
  );
}
