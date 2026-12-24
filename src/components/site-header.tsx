import Link from "next/link";
import { logoutAction } from "@/app/actions";
import { Button } from "@/components/ui/button";

export function SiteHeader({ loggedIn }: { loggedIn: boolean }) {
  return (
    <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/80 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-base font-bold tracking-tight text-neutral-900 transition-opacity hover:opacity-80 sm:text-lg"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-base shadow-sm shadow-indigo-900/20">
            🎬
          </span>
          <span className="hidden sm:inline">Box Office</span>
        </Link>
        <nav className="flex min-w-0 flex-1 items-center justify-end gap-0.5 overflow-x-auto text-sm font-medium [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="shrink-0 rounded-full px-2.5 text-neutral-600 hover:text-neutral-900 sm:px-3.5"
          >
            <Link href="/">Home</Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="shrink-0 rounded-full px-2.5 text-neutral-600 hover:text-neutral-900 sm:px-3.5"
          >
            <Link href="/movies">Movies</Link>
          </Button>
          {loggedIn && (
            <>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="shrink-0 rounded-full px-2.5 text-neutral-600 hover:text-neutral-900 sm:px-3.5"
              >
                <Link href="/people">People</Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="shrink-0 rounded-full px-2.5 text-neutral-600 hover:text-neutral-900 sm:px-3.5"
              >
                <Link href="/production-houses">Studios</Link>
              </Button>
            </>
          )}
          {loggedIn ? (
            <form action={logoutAction} className="shrink-0">
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                className="rounded-full px-2.5 text-neutral-600 hover:text-neutral-900 sm:px-3.5"
              >
                Logout
              </Button>
            </form>
          ) : (
            <Button
              asChild
              size="sm"
              className="ml-1 shrink-0 rounded-full bg-linear-to-r from-indigo-600 to-violet-600 px-3.5 shadow-sm shadow-indigo-900/20 hover:from-indigo-500 hover:to-violet-500"
            >
              <Link href="/login">Login</Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
