"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

interface NavItem {
  href: string;
  label: string;
}

export function SiteNav({
  loggedIn,
  logoutAction,
}: {
  loggedIn: boolean;
  logoutAction: () => Promise<void>;
}) {
  const pathname = usePathname();

  const items: NavItem[] = [
    { href: "/", label: "Home" },
    { href: "/movies", label: "Movies" },
    { href: "/directors", label: "Directors" },
    { href: "/leaderboard", label: "Leaderboard" },
    { href: "/compare", label: "Compare" },
    { href: "/calendar", label: "Calendar" },
    ...(loggedIn
      ? [
          { href: "/people", label: "People" },
          { href: "/production-houses", label: "Studios" },
        ]
      : []),
  ];

  function isActive(href: string): boolean {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
      {/* Desktop Navigation */}
      <nav className="hidden min-w-0 flex-1 items-center justify-end gap-0.5 text-sm font-medium md:flex">
        {items.map((item) => {
          const active = isActive(item.href);
          return (
            <Button
              key={item.href}
              asChild
              variant="ghost"
              size="sm"
              className={`shrink-0 rounded-full px-3 ${
                active
                  ? "bg-indigo-50 font-semibold text-indigo-700 hover:bg-indigo-100 hover:text-indigo-800"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              <Link href={item.href} aria-current={active ? "page" : undefined}>
                {item.label}
              </Link>
            </Button>
          );
        })}

        {loggedIn ? (
          <form action={logoutAction} className="shrink-0">
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="rounded-full px-3 text-neutral-600 hover:text-neutral-900"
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

      {/* Mobile Actions (Quick Add + Auth) */}
      <div className="flex flex-1 items-center justify-end gap-1.5 md:hidden">
        {loggedIn && (
          <Button
            asChild
            size="sm"
            className="h-8 shrink-0 rounded-full bg-linear-to-r from-indigo-600 to-violet-600 px-3 text-xs shadow-sm"
          >
            <Link href="/movies/add">+ Add</Link>
          </Button>
        )}
        {loggedIn ? (
          <form action={logoutAction} className="shrink-0">
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="h-8 rounded-full px-2.5 text-xs text-neutral-600 hover:text-neutral-900"
            >
              Logout
            </Button>
          </form>
        ) : (
          <Button
            asChild
            size="sm"
            className="h-8 shrink-0 rounded-full bg-linear-to-r from-indigo-600 to-violet-600 px-3.5 text-xs shadow-sm shadow-indigo-900/20 hover:from-indigo-500 hover:to-violet-500"
          >
            <Link href="/login">Login</Link>
          </Button>
        )}
      </div>
    </>
  );
}
