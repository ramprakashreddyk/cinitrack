"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, Bookmark, User } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/hooks/useCurrentUser";

export function BottomDock() {
  const pathname = usePathname();
  const { user } = useCurrentUser();

  const items = [
    {
      href: ROUTES.PUBLIC.HOME,
      label: "Home",
      icon: Home,
      active: pathname === ROUTES.PUBLIC.HOME,
    },
    {
      href: ROUTES.PUBLIC.MOVIES,
      label: "Discover",
      icon: Compass,
      active: pathname.startsWith(ROUTES.PUBLIC.MOVIES),
    },
    {
      href: ROUTES.PUBLIC.WATCHLIST,
      label: "Watchlist",
      icon: Bookmark,
      active: pathname.startsWith(ROUTES.PUBLIC.WATCHLIST),
    },
    {
      href: user ? ROUTES.PUBLIC.ACCOUNT : ROUTES.AUTH.LOGIN,
      label: user ? "Account" : "Sign In",
      icon: User,
      active:
        pathname.startsWith(ROUTES.PUBLIC.ACCOUNT) ||
        pathname.startsWith(ROUTES.AUTH.LOGIN),
    },
  ];

  return (
    <nav
      aria-label="Floating dock navigation"
      className="fixed bottom-4 left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-1 rounded-full border border-border bg-card/95 p-1.5 shadow-xl backdrop-blur-md"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              TYPOGRAPHY.meta,
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 transition-all duration-200 sm:px-4",
              item.active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
