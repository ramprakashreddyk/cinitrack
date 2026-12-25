"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
    isActive("/people") ||
    isActive("/production-houses") ||
    isActive("/studios");

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-neutral-200/90 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_-6px_rgba(0,0,0,0.08)] backdrop-blur md:hidden"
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
              className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition-colors ${
                active
                  ? "text-indigo-600"
                  : "text-neutral-500 active:text-neutral-900"
              }`}
            >
              <span
                className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                  active ? "bg-indigo-50 text-indigo-600" : ""
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span>{tab.label}</span>
            </Link>
          );
        })}

        <Dialog open={moreOpen} onOpenChange={setMoreOpen}>
          <DialogTrigger asChild>
            <button
              type="button"
              className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition-colors ${
                moreActive ? "text-indigo-600" : "text-neutral-500"
              }`}
            >
              <span
                className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                  moreActive ? "bg-indigo-50 text-indigo-600" : ""
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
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
                    ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                    : "border-neutral-200 hover:bg-neutral-50"
                }`}
              >
                <GitCompareArrows className="h-4 w-4 text-indigo-600" />
                Compare
              </Link>
              <Link
                href="/calendar"
                onClick={() => setMoreOpen(false)}
                className={`flex items-center gap-2.5 rounded-xl border p-3 text-sm font-medium transition-colors ${
                  isActive("/calendar")
                    ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                    : "border-neutral-200 hover:bg-neutral-50"
                }`}
              >
                <CalendarDays className="h-4 w-4 text-indigo-600" />
                Calendar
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
                        ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                        : "border-neutral-200 hover:bg-neutral-50"
                    }`}
                  >
                    <Users className="h-4 w-4 text-indigo-600" />
                    People
                  </Link>
                  <Link
                    href="/production-houses"
                    onClick={() => setMoreOpen(false)}
                    className={`flex items-center gap-2.5 rounded-xl border p-3 text-sm font-medium transition-colors ${
                      isActive("/production-houses")
                        ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                        : "border-neutral-200 hover:bg-neutral-50"
                    }`}
                  >
                    <Building2 className="h-4 w-4 text-indigo-600" />
                    Studios
                  </Link>
                </>
              )}
            </div>

            <div className="border-t border-neutral-100 pt-3">
              {loggedIn ? (
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 p-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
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
