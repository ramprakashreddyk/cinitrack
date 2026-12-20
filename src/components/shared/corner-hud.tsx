"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Film, Search, Shield, User as UserIcon, LogOut } from "lucide-react";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function CornerHud() {
  const router = useRouter();
  const { user, isLoading, logout } = useCurrentUser();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    if (!trimmed) {
      router.push(ROUTES.PUBLIC.MOVIES);
      return;
    }
    router.push(`${ROUTES.PUBLIC.MOVIES}?search=${encodeURIComponent(trimmed)}`);
  };

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  return (
    <>
      {/* Top-Left Brand Pill */}
      <Link
        href={ROUTES.PUBLIC.HOME}
        className="fixed left-4 top-3 z-40 inline-flex items-center gap-2 rounded-full border border-border bg-card/95 py-1.5 pl-1.5 pr-3.5 shadow-md backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:left-5 sm:gap-2.5 sm:pl-2"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-primary via-sky-500 to-cyan-500 text-primary-foreground shadow-sm">
          <Film className="h-3.5 w-3.5" />
        </span>
        <span className={cn(TYPOGRAPHY.h4, "tracking-tight text-foreground")}>
          CineTrack
        </span>
        <span
          className={cn(
            TYPOGRAPHY.meta,
            "hidden rounded-full bg-primary/10 px-2 py-0.5 font-mono text-primary sm:inline-block"
          )}
        >
          GLOBAL CINEMA
        </span>
      </Link>

      {/* Top-Right Command & Auth Pills */}
      <div className="fixed right-4 top-3 z-40 flex items-center gap-1.5 sm:right-5 sm:gap-2">
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-card/95 px-2.5 py-1.5 text-muted-foreground shadow-md backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:text-foreground sm:px-3.5"
        >
          <span
            className={cn(
              TYPOGRAPHY.meta,
              "hidden rounded bg-primary/10 px-1.5 py-0.5 font-mono text-primary sm:inline"
            )}
          >
            ⌘K
          </span>
          <span className={cn(TYPOGRAPHY.meta, "hidden lg:inline")}>
            Search movies, directors, music directors, studios...
          </span>
          <Search className="h-4 w-4 text-primary lg:hidden" />
        </button>

        <div className="rounded-full border border-border bg-card/95 shadow-md backdrop-blur-md">
          <ThemeToggle />
        </div>

        {isLoading ? (
          <div className="h-9 w-24 animate-pulse rounded-full bg-muted" />
        ) : user ? (
          <div className="flex items-center gap-1.5">
            {isAdmin && (
              <Link
                href={ROUTES.ADMIN.DASHBOARD}
                className={cn(
                  TYPOGRAPHY.meta,
                  "hidden items-center gap-1 rounded-full border border-border bg-card/95 px-3 py-2 text-foreground shadow-md backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 sm:inline-flex"
                )}
              >
                <Shield className="h-3.5 w-3.5 text-primary" />
                <span>Studio</span>
              </Link>
            )}

            <Link
              href={ROUTES.PUBLIC.ACCOUNT}
              className={cn(
                TYPOGRAPHY.meta,
                "inline-flex items-center gap-1.5 rounded-full border border-border bg-card/95 px-3 py-2 text-foreground shadow-md backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40"
              )}
            >
              <UserIcon className="h-3.5 w-3.5 text-primary" />
              <span className="max-w-24 truncate">{user.name}</span>
            </Link>

            <button
              type="button"
              onClick={logout}
              aria-label="Sign out"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card/95 text-muted-foreground shadow-md backdrop-blur-md transition-colors hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            <Link
              href={ROUTES.AUTH.LOGIN}
              className={cn(
                TYPOGRAPHY.meta,
                "hidden items-center rounded-full border border-border bg-card/95 px-3.5 py-2 text-foreground shadow-md backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-primary sm:inline-flex"
              )}
            >
              Sign In
            </Link>
            <Link
              href={ROUTES.AUTH.REGISTER}
              className={cn(
                TYPOGRAPHY.meta,
                "inline-flex items-center rounded-full bg-gradient-to-br from-primary via-sky-500 to-cyan-500 px-3.5 py-2 text-primary-foreground shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg"
              )}
            >
              Get Started
            </Link>
          </div>
        )}
      </div>

      {/* Spotlight Search Dialog (⌘K) */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Discover Cinema</DialogTitle>
            <DialogDescription>
              Search by movie title, director, music director, actor, or
              production house.
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <form onSubmit={handleSearchSubmit} className="space-y-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. Kalki, Rajamouli, A24, Harbin..."
                  className="h-11 rounded-full pl-10 pr-4"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSearchOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Search Catalog</Button>
              </div>
            </form>
          </DialogBody>
        </DialogContent>
      </Dialog>
    </>
  );
}
