"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Building2,
  CalendarDays,
  Clapperboard,
  Film,
  GitCompareArrows,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  PlusCircle,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function MobileBottomNav({
  loggedIn,
  logoutAction,
}: {
  loggedIn: boolean;
  logoutAction: () => Promise<void>;
}) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  function isActive(href: string): boolean {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const tabs = [
    { href: "/", label: "Home", icon: Home },
    { href: "/movies", label: "Movies", icon: Film },
    { href: "/directors", label: "Directors", icon: Clapperboard },
    { href: "/leaderboard", label: "Ranks", icon: Trophy },
  ];

  const moreActive =
    isActive("/compare") ||
    isActive("/calendar") ||
    isActive("/recap") ||
    isActive("/people") ||
    isActive("/production-houses") ||
    isActive("/studios");

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/12 bg-[#0b0d14]/70 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-6px_rgba(0,0,0,0.5)] backdrop-blur-2xl md:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {tabs.map((tab) => {
          const active = isActive(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] transition-colors ${
                active
                  ? "font-semibold text-white"
                  : "font-medium text-neutral-400 active:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-nav-top-bar"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute top-0 h-0.5 w-8 rounded-full bg-linear-to-r from-indigo-400 via-violet-400 to-cyan-400 shadow-[0_2px_10px_rgba(99,102,241,0.85)]"
                />
              )}
              <span
                className={`relative flex h-7 w-11 items-center justify-center rounded-xl transition-colors ${
                  active ? "text-white" : ""
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl border border-indigo-400/40 bg-linear-to-r from-indigo-500/30 via-violet-500/25 to-cyan-500/25 shadow-[0_0_16px_-4px_rgba(99,102,241,0.55)]"
                  />
                )}
                <Icon className="relative z-10 h-4 w-4" />
              </span>
              <span>{tab.label}</span>
            </Link>
          );
        })}

        <Dialog open={moreOpen} onOpenChange={setMoreOpen}>
          <DialogTrigger asChild>
            <button
              type="button"
              className={`relative flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] transition-colors ${
                moreActive ? "font-semibold text-white" : "font-medium text-neutral-400"
              }`}
            >
              {moreActive && (
                <motion.span
                  layoutId="mobile-nav-top-bar"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute top-0 h-0.5 w-8 rounded-full bg-linear-to-r from-indigo-400 via-violet-400 to-cyan-400 shadow-[0_2px_10px_rgba(99,102,241,0.85)]"
                />
              )}
              <span
                className={`relative flex h-7 w-11 items-center justify-center rounded-xl transition-colors ${
                  moreActive ? "text-white" : ""
                }`}
              >
                {moreActive && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl border border-indigo-400/40 bg-linear-to-r from-indigo-500/30 via-violet-500/25 to-cyan-500/25 shadow-[0_0_16px_-4px_rgba(99,102,241,0.55)]"
                  />
                )}
                <LayoutGrid className="relative z-10 h-4 w-4" />
              </span>
              <span>More</span>
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Explore &amp; Manage</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                href="/compare"
                onClick={() => setMoreOpen(false)}
                className={`flex items-center gap-2.5 rounded-xl border p-3 text-sm font-medium transition-colors ${
                  isActive("/compare")
                    ? "border-indigo-400/50 bg-indigo-500/20 text-white"
                    : "border-white/15 bg-white/4 text-neutral-200 hover:bg-white/10"
                }`}
              >
                <GitCompareArrows className="h-4 w-4 text-cyan-400" />
                Compare
              </Link>
              <Link
                href="/calendar"
                onClick={() => setMoreOpen(false)}
                className={`flex items-center gap-2.5 rounded-xl border p-3 text-sm font-medium transition-colors ${
                  isActive("/calendar")
                    ? "border-indigo-400/50 bg-indigo-500/20 text-white"
                    : "border-white/15 bg-white/4 text-neutral-200 hover:bg-white/10"
                }`}
              >
                <CalendarDays className="h-4 w-4 text-cyan-400" />
                Calendar
              </Link>
              <Link
                href="/recap"
                onClick={() => setMoreOpen(false)}
                className={`col-span-2 flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-medium transition-colors ${
                  isActive("/recap")
                    ? "border-cyan-400/50 bg-cyan-500/20 text-white"
                    : "border-indigo-400/35 bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500/25"
                }`}
              >
                <Sparkles className="h-4 w-4 text-cyan-300" />
                Box Office Wrapped
              </Link>

              {loggedIn && (
                <>
                  <Link
                    href="/movies/add"
                    onClick={() => setMoreOpen(false)}
                    className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 to-violet-600 p-3 text-sm font-semibold text-white shadow-sm"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Add New Movie
                  </Link>
                  <Link
                    href="/people"
                    onClick={() => setMoreOpen(false)}
                    className={`flex items-center gap-2.5 rounded-xl border p-3 text-sm font-medium transition-colors ${
                      isActive("/people")
                        ? "border-indigo-400/50 bg-indigo-500/20 text-white"
                        : "border-white/15 bg-white/4 text-neutral-200 hover:bg-white/10"
                    }`}
                  >
                    <Users className="h-4 w-4 text-cyan-400" />
                    People
                  </Link>
                  <Link
                    href="/production-houses"
                    onClick={() => setMoreOpen(false)}
                    className={`flex items-center gap-2.5 rounded-xl border p-3 text-sm font-medium transition-colors ${
                      isActive("/production-houses")
                        ? "border-indigo-400/50 bg-indigo-500/20 text-white"
                        : "border-white/15 bg-white/4 text-neutral-200 hover:bg-white/10"
                    }`}
                  >
                    <Building2 className="h-4 w-4 text-cyan-400" />
                    Studios
                  </Link>
                </>
              )}
            </div>

            <div className="border-t border-white/10 pt-3">
              {loggedIn ? (
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 p-2.5 text-sm font-medium text-neutral-200 hover:bg-white/10 hover:text-white"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </form>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMoreOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 p-2.5 text-sm font-medium text-white"
                >
                  <LogIn className="h-4 w-4" />
                  Admin Login
                </Link>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </nav>
  );
}
