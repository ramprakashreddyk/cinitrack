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
    <nav className="flex min-w-0 flex-1 items-center justify-end gap-0.5 overflow-x-auto text-sm font-medium [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {items.map((item) => {
        const active = isActive(item.href);
        return (
          <Button
            key={item.href}
            asChild
            variant="ghost"
            size="sm"
            className={`shrink-0 rounded-full px-2.5 sm:px-3.5 ${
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
  );
}
