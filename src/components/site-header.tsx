import Link from "next/link";
import { logoutAction } from "@/app/actions";

export function SiteHeader({ loggedIn }: { loggedIn: boolean }) {
  return (
    <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="text-lg font-bold tracking-tight text-neutral-900 transition-opacity hover:opacity-70"
        >
          🎬 Box Office
        </Link>
        <nav className="flex items-center gap-1 text-sm font-medium">
          <Link
            href="/"
            className="rounded-full px-3.5 py-2 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
          >
            Home
          </Link>
          <Link
            href="/movies"
            className="rounded-full px-3.5 py-2 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
          >
            Movies
          </Link>
          {loggedIn && (
            <>
              <Link
                href="/people"
                className="rounded-full px-3.5 py-2 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
              >
                People
              </Link>
              <Link
                href="/production-houses"
                className="rounded-full px-3.5 py-2 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
              >
                Studios
              </Link>
            </>
          )}
          {loggedIn ? (
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-full px-3.5 py-2 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
              >
                Logout
              </button>
            </form>
          ) : (
            <Link
              href="/login"
              className="ml-1 rounded-full bg-neutral-900 px-4 py-2 text-white transition-colors hover:bg-neutral-700"
            >
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
