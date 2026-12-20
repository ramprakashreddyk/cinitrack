"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ROUTES } from "@/config/routes";

interface CinemaPulseBarProps {
  nowShowingCount: number;
  upcomingCount: number;
  recentlyReleasedCount: number;
  totalCatalogCount: number;
  industriesCount: number;
  isLoading: boolean;
}

function AnimatedNumber({ target }: { target: number }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (target <= 0) {
      setValue(0);
      return;
    }
    const duration = 650;
    const start = performance.now();
    let frame = 0;

    const step = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      }
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return <>{value.toLocaleString()}</>;
}

export function CinemaPulseBar({
  nowShowingCount,
  upcomingCount,
  recentlyReleasedCount,
  totalCatalogCount,
  isLoading,
}: CinemaPulseBarProps) {
  if (isLoading) return null;

  const stats = [
    {
      label: "Now Showing",
      value: nowShowingCount,
      href: ROUTES.PUBLIC.MOVIES_NOW_SHOWING,
      accent: "var(--accent-jade)",
      tint: "var(--tint-jade)",
      live: true,
    },
    {
      label: "Coming Soon",
      value: upcomingCount,
      href: ROUTES.PUBLIC.MOVIES_UPCOMING,
      accent: "var(--accent-coral)",
      tint: "var(--tint-coral)",
      live: false,
    },
    {
      label: "Recently Released",
      value: recentlyReleasedCount,
      href: `${ROUTES.PUBLIC.MOVIES}?status=released`,
      accent: "var(--accent-blue)",
      tint: "var(--tint-blue)",
      live: false,
    },
    {
      label: "Total Movies",
      value: totalCatalogCount,
      href: ROUTES.PUBLIC.MOVIES,
      accent: "var(--accent-indigo)",
      tint: "var(--tint-indigo)",
      live: false,
    },
  ];

  return (
    <section
      aria-label="Quick Discovery Statistics"
      className="border-y border-hairline"
      style={{ backgroundColor: "var(--bg-surface)" }}
    >
      <div className="mx-auto grid max-w-[1360px] grid-cols-2 divide-y divide-hairline border-hairline lg:grid-cols-4 lg:divide-x lg:divide-y-0">
        {stats.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="group relative flex items-center justify-between gap-3 overflow-hidden px-5 py-6 transition-colors"
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background: `linear-gradient(135deg, ${item.tint}, transparent 75%)`,
              }}
            />
            <span
              className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 transition-transform duration-300 group-hover:scale-x-100"
              style={{ backgroundColor: item.accent }}
            />
            <div className="relative z-10">
              <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                {item.live && (
                  <span
                    className="h-2 w-2 rounded-full animate-pulse"
                    style={{ backgroundColor: item.accent }}
                  />
                )}
                {item.label}
              </span>
              <span className="mt-1 block font-display text-3xl font-bold text-foreground sm:text-4xl">
                <AnimatedNumber target={item.value} />
              </span>
            </div>
            <span
              className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-110"
              style={{ backgroundColor: item.tint }}
            >
              <ArrowUpRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                style={{ color: item.accent }}
              />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
