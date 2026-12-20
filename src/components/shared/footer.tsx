import Link from "next/link";
import { ROUTES } from "@/config/routes";

export function PublicFooter() {
  return (
    <footer
      className="border-t border-hairline"
      style={{ backgroundColor: "var(--bg-surface)" }}
    >
      <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-12">
        <div className="md:col-span-5">
          <Link
            href={ROUTES.PUBLIC.HOME}
            className="inline-flex items-center gap-2.5"
          >
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full font-display text-xs font-bold text-white"
              style={{
                background:
                  "linear-gradient(135deg, var(--accent-indigo), var(--accent-coral))",
              }}
            >
              CT
            </span>
            <span className="font-display text-base font-bold text-foreground">
              CineTrack
            </span>
          </Link>
          <p className="mt-3 max-w-sm text-xs leading-relaxed text-muted-foreground">
            Global movie discovery, box-office tracking, and career filmography
            archive across Hollywood, Bollywood, Tollywood, Kollywood, and world
            cinema.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-6 text-xs sm:grid-cols-3 md:col-span-7">
          <div className="flex flex-col gap-2">
            <span className="mb-1 font-mono uppercase tracking-wider text-muted-foreground">
              Explore
            </span>
            <Link
              href={ROUTES.PUBLIC.MOVIES}
              className="text-foreground hover:underline"
            >
              Discover Movies
            </Link>
            <Link
              href={ROUTES.PUBLIC.MOVIES_NOW_SHOWING}
              className="text-foreground hover:underline"
            >
              Now Showing
            </Link>
            <Link
              href={ROUTES.PUBLIC.MOVIES_UPCOMING}
              className="text-foreground hover:underline"
            >
              Upcoming Releases
            </Link>
            <Link
              href={ROUTES.PUBLIC.PEOPLE}
              className="text-foreground hover:underline"
            >
              People &amp; Talent
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            <span className="mb-1 font-mono uppercase tracking-wider text-muted-foreground">
              Account
            </span>
            <Link
              href={ROUTES.PUBLIC.WATCHLIST}
              className="text-foreground hover:underline"
            >
              My Watchlist
            </Link>
            <Link
              href={ROUTES.PUBLIC.ACCOUNT}
              className="text-foreground hover:underline"
            >
              Profile Settings
            </Link>
            <Link
              href={ROUTES.AUTH.LOGIN}
              className="text-foreground hover:underline"
            >
              Sign In
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            <span className="mb-1 font-mono uppercase tracking-wider text-muted-foreground">
              Platform
            </span>
            <Link
              href={`${ROUTES.PUBLIC.MOVIES}?sort=collection`}
              className="text-foreground hover:underline"
            >
              Box Office Charts
            </Link>
            <Link
              href={`${ROUTES.PUBLIC.MOVIES}?sort=rating`}
              className="text-foreground hover:underline"
            >
              Top Rated
            </Link>
            <Link
              href={ROUTES.PUBLIC.HOME}
              className="text-foreground hover:underline"
            >
              Spotlight
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-hairline">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 px-4 py-4 font-mono text-[11px] text-muted-foreground sm:px-6">
          <span>© 2026 CineTrack Studio. All rights reserved.</span>
          <span>Editorial Cinema Platform</span>
        </div>
      </div>
    </footer>
  );
}
