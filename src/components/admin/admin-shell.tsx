"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  Clapperboard,
  Database,
  ExternalLink,
  Film,
  Images,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareWarning,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useLogout } from "@/hooks/useLogout";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";
import type { SafeUser } from "@/types";

interface AdminShellProps {
  user: SafeUser;
  children: React.ReactNode;
}

const ADMIN_NAV_ITEMS = [
  { label: "Dashboard", href: ROUTES.ADMIN.DASHBOARD, icon: LayoutDashboard },
  { label: "Movies", href: ROUTES.ADMIN.MOVIES, icon: Film },
  { label: "Talent", href: ROUTES.ADMIN.PEOPLE, icon: Users },
  { label: "Companies", href: ROUTES.ADMIN.COMPANIES, icon: Building2 },
  { label: "Banners", href: ROUTES.ADMIN.BANNERS, icon: Images },
  {
    label: "Announcements",
    href: ROUTES.ADMIN.ANNOUNCEMENTS,
    icon: Megaphone,
  },
  {
    label: "Box Office",
    href: ROUTES.ADMIN.BOX_OFFICE,
    icon: TrendingUp,
  },
  { label: "Master Data", href: ROUTES.ADMIN.MASTER_DATA, icon: Database },
  {
    label: "Moderation",
    href: ROUTES.ADMIN.REVIEWS,
    icon: MessageSquareWarning,
  },
] as const;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return (parts[0]?.[0] ?? "A").toUpperCase();
  return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

export function AdminShell({ user, children }: AdminShellProps) {
  const pathname = usePathname();
  const { logout } = useLogout();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const isUsersOrAuditActive =
    pathname.startsWith(ROUTES.ADMIN.USERS) ||
    pathname.startsWith(ROUTES.ADMIN.AUDIT_LOGS);

  const navItems =
    user.role === "SUPER_ADMIN"
      ? [
          ...ADMIN_NAV_ITEMS,
          {
            label: "Users & Logs",
            href: ROUTES.ADMIN.USERS,
            icon: ShieldCheck,
          },
        ]
      : [...ADMIN_NAV_ITEMS];

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Sticky Top Admin Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Left: Brand + Desktop Nav */}
          <div className="flex min-w-0 flex-1 items-center gap-4">
            <Link
              href={ROUTES.ADMIN.DASHBOARD}
              className="group flex shrink-0 items-center gap-2.5"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm transition-transform duration-200 group-hover:scale-105">
                <Clapperboard className="h-5 w-5" />
              </span>
              <div className="flex flex-col">
                <span className="font-display text-lg font-bold leading-none tracking-tight text-foreground">
                  CineTrack
                </span>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-primary">
                  Studio
                </span>
              </div>
            </Link>

            <nav
              aria-label="Admin Studio Navigation"
              className="hidden min-w-0 flex-1 items-center gap-0.5 overflow-x-auto lg:flex"
            >
              {navItems.map((item) => {
                const isActive =
                  item.href === ROUTES.ADMIN.DASHBOARD
                    ? pathname === ROUTES.ADMIN.DASHBOARD
                    : item.href === ROUTES.ADMIN.USERS
                      ? isUsersOrAuditActive
                      : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "shrink-0 whitespace-nowrap rounded-md px-2 py-1.5 text-xs font-medium transition-colors",
                      isActive
                        ? "bg-secondary text-foreground"
                        : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Right: Public Site Link, Theme Toggle, User Dropdown, Mobile Sheet */}
          <div className="flex shrink-0 items-center gap-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="hidden h-9 gap-1.5 sm:inline-flex"
            >
              <Link href={ROUTES.PUBLIC.HOME}>
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Public Site</span>
              </Link>
            </Button>

            <ThemeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="hidden h-9 gap-2 rounded-full pl-1.5 pr-3 sm:inline-flex"
                >
                  <Avatar className="h-7 w-7">
                    <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                  </Avatar>
                  <span className="max-w-28 truncate text-sm font-medium">
                    {user.name}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold leading-none">
                        {user.name}
                      </p>
                      <Badge variant="secondary" className="text-[10px]">
                        {user.role === "SUPER_ADMIN" ? "Super" : "Admin"}
                      </Badge>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={ROUTES.PUBLIC.HOME} className="cursor-pointer">
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Public Discovery
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={logout}
                  className="cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Drawer */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-9 w-9 lg:hidden"
                  aria-label="Open studio navigation"
                >
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="flex flex-col">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
                      <Clapperboard className="h-4 w-4" />
                    </span>
                    CineTrack Studio
                  </SheetTitle>
                  <SheetDescription>
                    Catalog, talent, banners &amp; governance
                  </SheetDescription>
                </SheetHeader>

                <Separator />

                <nav className="flex flex-col gap-1 overflow-y-auto">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      item.href === ROUTES.ADMIN.DASHBOARD
                        ? pathname === ROUTES.ADMIN.DASHBOARD
                        : item.href === ROUTES.ADMIN.USERS
                          ? isUsersOrAuditActive
                          : pathname.startsWith(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                          isActive
                            ? "bg-secondary text-foreground"
                            : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                        )}
                      >
                        <Icon className="h-4 w-4 text-primary" />
                        {item.label}
                      </Link>
                    );
                  })}
                </nav>

                <Separator />

                <div className="mt-auto flex flex-col gap-2">
                  <Button
                    asChild
                    variant="outline"
                    className="justify-start"
                    onClick={() => setMobileOpen(false)}
                  >
                    <Link href={ROUTES.PUBLIC.HOME}>
                      <ExternalLink className="mr-2 h-4 w-4" />
                      Public Site
                    </Link>
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      setMobileOpen(false);
                      logout();
                    }}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {children}
      </main>
    </div>
  );
}
