"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Bookmark,
  Film,
  LogOut,
  Menu,
  Search,
  Shield,
  Sparkles,
  Star,
  User as UserIcon,
} from "lucide-react";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { catalogClient } from "@/services/client/catalog.client";
import type { MovieRecord } from "@/services/client/movie.client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

function getInitials(name?: string | null): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

const NAV_LINKS = [
  { label: "Home", href: ROUTES.PUBLIC.HOME },
  { label: "Discover", href: ROUTES.PUBLIC.MOVIES },
  { label: "Now Showing", href: ROUTES.PUBLIC.MOVIES_NOW_SHOWING },
  { label: "Upcoming", href: ROUTES.PUBLIC.MOVIES_UPCOMING },
  { label: "People", href: ROUTES.PUBLIC.PEOPLE },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useCurrentUser();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<MovieRecord[]>([]);
  const [searching, setSearching] = useState(false);

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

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

  const runSearch = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await catalogClient.query({
        search: trimmed,
        limit: 8,
      });
      setResults(res.items ?? []);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void runSearch(query);
    }, 220);
    return () => clearTimeout(timer);
  }, [query, runSearch]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setSearchOpen(false);
    router.push(`${ROUTES.PUBLIC.MOVIES}?search=${encodeURIComponent(trimmed)}`);
  }

  function isActive(href: string) {
    if (href === ROUTES.PUBLIC.HOME) return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-hairline/50 bg-background/80 px-4 py-3 backdrop-blur-xl sm:px-6">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-3">
          {/* Left: Brand Pill */}
          <Link
            href={ROUTES.PUBLIC.HOME}
            className="glass-pill flex items-center gap-2.5 rounded-full px-3.5 py-2 shadow-sm transition-colors hover:border-primary/60"
          >
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full font-display text-xs font-bold tracking-tight text-white"
              style={{
                background:
                  "linear-gradient(135deg, var(--accent-indigo), var(--accent-coral))",
              }}
            >
              CT
            </span>
            <div className="leading-none">
              <span className="block font-display text-sm font-bold tracking-tight text-foreground">
                CineTrack
              </span>
              <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                Global Cinema
              </span>
            </div>
          </Link>

          {/* Center: Floating Island Nav (Desktop) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-1 glass-pill rounded-full p-1.5 shadow-sm"
          >
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-4 py-1.5 font-sans text-xs transition-colors",
                    active
                      ? "bg-primary font-semibold text-primary-foreground shadow-xs"
                      : "font-medium text-muted-foreground hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Floating Utility Cluster */}
          <div className="glass-pill flex items-center gap-1.5 rounded-full p-1.5 shadow-sm">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open global search"
              className="flex items-center gap-2 rounded-full px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
            >
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline font-mono text-[11px]">⌘K</span>
            </button>

            <Link
              href={ROUTES.PUBLIC.WATCHLIST}
              aria-label="Watchlist"
              className={cn(
                "relative flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-muted/70",
                isActive(ROUTES.PUBLIC.WATCHLIST)
                  ? "text-primary"
                  : "text-foreground"
              )}
            >
              <Bookmark className="h-4 w-4" />
            </Link>

            <ThemeToggle />

            {!isLoading && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="hidden sm:flex items-center gap-2 rounded-full elevated-surface py-1 pl-1 pr-3 transition-colors hover:border-primary/60"
                  >
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="bg-primary font-mono text-[10px] font-bold text-primary-foreground">
                        {getInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="max-w-[96px] truncate font-sans text-xs font-semibold text-foreground">
                      {user.name?.split(" ")[0] || "Account"}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user.name}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={ROUTES.PUBLIC.WATCHLIST}>
                      <Bookmark className="mr-2 h-4 w-4" />
                      My Watchlist
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href={ROUTES.PUBLIC.ACCOUNT}>
                      <UserIcon className="mr-2 h-4 w-4" />
                      Profile Settings
                    </Link>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link href={ROUTES.ADMIN.DASHBOARD}>
                        <Shield className="mr-2 h-4 w-4" />
                        Admin Studio
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => void logout()}
                    className="text-destructive focus:text-destructive"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : !isLoading ? (
              <Link
                href={ROUTES.AUTH.LOGIN}
                className="hidden sm:inline-flex items-center rounded-full bg-primary px-3.5 py-1.5 font-sans text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Sign In
              </Link>
            ) : null}

            {/* Mobile Menu Drawer */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <button
                  type="button"
                  aria-label="Open menu"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-foreground lg:hidden hover:bg-muted/70"
                >
                  <Menu className="h-4 w-4" />
                </button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-6">
                <SheetHeader className="border-b border-border pb-4 text-left">
                  <SheetTitle className="font-display text-lg font-bold">
                    CineTrack
                  </SheetTitle>
                  <SheetDescription className="font-mono text-[11px] uppercase tracking-wider">
                    Global Cinema
                  </SheetDescription>
                </SheetHeader>
                <nav className="mt-6 flex flex-col gap-2">
                  {[
                    ...NAV_LINKS,
                    { label: "Watchlist", href: ROUTES.PUBLIC.WATCHLIST },
                  ].map((item) => {
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "rounded-full px-4 py-2.5 text-sm transition-colors",
                          active
                            ? "bg-primary font-semibold text-primary-foreground"
                            : "font-medium text-foreground hover:bg-muted"
                        )}
                      >
                        {item.label}
                      </Link>
                    );
                  })}
                  {isAdmin && (
                    <Link
                      href={ROUTES.ADMIN.DASHBOARD}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-full px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
                    >
                      Admin Studio
                    </Link>
                  )}
                </nav>
                <div className="mt-auto border-t border-border pt-4">
                  {user ? (
                    <div className="flex items-center justify-between">
                      <Link
                        href={ROUTES.PUBLIC.ACCOUNT}
                        onClick={() => setMobileOpen(false)}
                        className="text-sm font-semibold text-foreground"
                      >
                        {user.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileOpen(false);
                          void logout();
                        }}
                        className="font-mono text-xs text-destructive"
                      >
                        Sign Out
                      </button>
                    </div>
                  ) : (
                    <Link
                      href={ROUTES.AUTH.LOGIN}
                      onClick={() => setMobileOpen(false)}
                      className="font-mono text-xs font-semibold text-primary"
                    >
                      Sign In →
                    </Link>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Global Search Dialog (⌘K) */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="max-w-xl p-0 overflow-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>Search CineTrack</DialogTitle>
            <DialogDescription>
              Search movies, directors, actors, or industries.
            </DialogDescription>
          </DialogHeader>
          <DialogBody className="p-5 space-y-4">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-3 border-b border-border pb-3"
            >
              <Search className="h-5 w-5 text-muted-foreground shrink-0" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search movies, directors, actors..."
                autoFocus
                className="border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
              />
              <Button type="submit" size="sm" className="rounded-full">
                Search
              </Button>
            </form>

            <div className="space-y-1.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                {searching
                  ? "Searching..."
                  : query.trim()
                  ? `Results (${results.length})`
                  : "Quick Jumps"}
              </span>

              {query.trim() && !searching && results.length === 0 && (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No matching movies found.
                </p>
              )}

              {results.map((movie) => (
                <Link
                  key={movie._id}
                  href={ROUTES.PUBLIC.MOVIE_DETAILS(movie.slug)}
                  onClick={() => setSearchOpen(false)}
                  className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-muted"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-xs font-bold text-primary">
                      {movie.title.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">
                        {movie.title}
                      </p>
                      <p className="truncate font-mono text-[11px] text-muted-foreground">
                        {movie.primaryReleaseDate
                          ? new Date(movie.primaryReleaseDate).getFullYear()
                          : "TBA"}{" "}
                        {movie.director ? `· Dir. ${movie.director}` : ""}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {movie.averageRating ? (
                      <Badge variant="outline" className="font-mono text-[11px]">
                        <Star className="mr-1 h-3 w-3 fill-current" />
                        {movie.averageRating.toFixed(1)}
                      </Badge>
                    ) : null}
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
              ))}

              {!query.trim() && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                  <Link
                    href={ROUTES.PUBLIC.MOVIES_NOW_SHOWING}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-muted"
                  >
                    <span className="flex items-center gap-2">
                      <Film className="h-4 w-4 text-primary" />
                      Now Showing
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </Link>
                  <Link
                    href={ROUTES.PUBLIC.MOVIES_UPCOMING}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-muted"
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-primary" />
                      Upcoming Releases
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </Link>
                </div>
              )}
            </div>
          </DialogBody>
        </DialogContent>
      </Dialog>
    </>
  );
}
