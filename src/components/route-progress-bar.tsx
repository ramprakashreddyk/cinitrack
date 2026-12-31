"use client";

import { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function RouteProgressBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [navigating, setNavigating] = useState(false);

  // Stop bar when route or query params finish changing
  useEffect(() => {
    const t = setTimeout(() => setNavigating(false), 0);
    return () => clearTimeout(t);
  }, [pathname, searchParams]);

  // Start bar immediately on any internal link click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || anchor.target === "_blank") return;

      try {
        const nextUrl = new URL(href, window.location.origin);
        if (nextUrl.origin !== window.location.origin) return;
        const currentFull = window.location.pathname + window.location.search;
        const nextFull = nextUrl.pathname + nextUrl.search;
        if (nextFull !== currentFull) {
          setNavigating(true);
        }
      } catch {
        // Ignore malformed URLs
      }
    }

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, []);

  if (!navigating) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-transparent"
    >
      <div className="h-full w-2/3 animate-pulse rounded-r-full bg-linear-to-r from-indigo-500 via-cyan-400 to-emerald-400 shadow-[0_0_12px_rgba(56,189,248,0.8)]" />
    </div>
  );
}
