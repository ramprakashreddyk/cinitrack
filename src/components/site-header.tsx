import Link from "next/link";
import { logoutAction } from "@/app/actions";
import { NotificationsBell } from "@/components/notifications-bell";
import { SiteNav } from "@/components/site-nav";

export function SiteHeader({ loggedIn }: { loggedIn: boolean }) {
  return (
    <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/80 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-base font-bold tracking-tight text-neutral-900 transition-opacity hover:opacity-80 sm:text-lg"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-base shadow-sm shadow-indigo-900/20">
            🎬
          </span>
          <span>Box Office</span>
        </Link>
        <SiteNav loggedIn={loggedIn} logoutAction={logoutAction} />
        <NotificationsBell loggedIn={loggedIn} />
      </div>
    </header>
  );
}
