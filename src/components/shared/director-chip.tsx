"use client";

import Link from "next/link";
import { ROUTES } from "@/config/routes";
import { cn } from "@/lib/utils";
import type { KeyCreditRef } from "@/services/client/movie.client";

interface DirectorChipProps {
  director?: KeyCreditRef | null;
  directors?: KeyCreditRef[];
  variant?: "light" | "hero";
  className?: string;
}

export function DirectorChip({
  director,
  directors,
  variant = "light",
  className,
}: DirectorChipProps) {
  const list =
    directors && directors.length > 0
      ? directors
      : director
        ? [director]
        : [];

  if (list.length === 0) return null;

  const primary = list[0];
  const extraCount = list.length - 1;

  if (variant === "hero") {
    return (
      <Link
        href={ROUTES.PUBLIC.PERSON_PROFILE(primary._id)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary/15 px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground",
          className
        )}
      >
        <span className="truncate">
          Directed by {primary.name}
          {extraCount > 0 ? ` +${extraCount}` : ""}
        </span>
      </Link>
    );
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {list.slice(0, 2).map((d, idx) => (
        <Link
          key={d._id}
          href={ROUTES.PUBLIC.PERSON_PROFILE(d._id)}
          className="inline-flex max-w-full items-center self-start rounded-md border border-primary/25 bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          <span className="truncate">
            {idx === 0 ? `Directed by ${d.name}` : d.name}
          </span>
        </Link>
      ))}
    </div>
  );
}
