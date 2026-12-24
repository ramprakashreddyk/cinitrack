import Link from "next/link";
import { logoutAction } from "@/app/actions";
import { Button } from "@/components/ui/button";

export function SiteHeader({ loggedIn }: { loggedIn: boolean }) {
  return (
    <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/80 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-neutral-900 transition-opacity hover:opacity-80"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-base shadow-sm shadow-indigo-900/20">
            🎬
          </span>
          Box Office
        </Link>
        <nav className="flex items-center gap-1 text-sm font-medium">
          <Button asChild variant="ghost" className="rounded-full text-neutral-600 hover:text-neutral-900">
            <Link href="/">Home</Link>
          </Button>
          <Button asChild variant="ghost" className="rounded-full text-neutral-600 hover:text-neutral-900">
            <Link href="/movies">Movies</Link>
          </Button>
          {loggedIn && (
            <>
              <Button asChild variant="ghost" className="rounded-full text-neutral-600 hover:text-neutral-900">
                <Link href="/people">People</Link>
              </Button>
              <Button asChild variant="ghost" className="rounded-full text-neutral-600 hover:text-neutral-900">
                <Link href="/production-houses">Studios</Link>
              </Button>
            </>
          )}
          {loggedIn ? (
            <form action={logoutAction}>
              <Button
                type="submit"
                variant="ghost"
                className="rounded-full text-neutral-600 hover:text-neutral-900"
              >
                Logout
              </Button>
            </form>
          ) : (
            <Button
              asChild
              className="ml-1 rounded-full bg-linear-to-r from-indigo-600 to-violet-600 shadow-sm shadow-indigo-900/20 hover:from-indigo-500 hover:to-violet-500"
            >
              <Link href="/login">Login</Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
