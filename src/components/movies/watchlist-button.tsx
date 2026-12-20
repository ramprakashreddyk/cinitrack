"use client";

import { BookmarkPlus, BookmarkCheck, Eye, Loader2 } from "lucide-react";
import { useWatchlistButton } from "@/hooks/useWatchlistButton";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function WatchlistButton({
  movieId,
  isAuthenticated,
  className,
}: {
  movieId: string;
  isAuthenticated: boolean;
  className?: string;
}) {
  const { status, isLoading, isSaving, setWatchStatus, remove } =
    useWatchlistButton(movieId, isAuthenticated);

  if (isLoading) {
    return (
      <button
        type="button"
        disabled
        className={cn(
          "flex flex-1 items-center justify-center gap-1.5 rounded-full border border-border bg-background py-2.5 text-sm font-semibold text-muted-foreground",
          className
        )}
      >
        <Loader2 className="h-4 w-4 animate-spin" />
      </button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          disabled={isSaving}
          className={cn(
            "flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border py-2.5 text-sm font-semibold transition-colors disabled:opacity-60",
            status
              ? "border-primary bg-primary/10 text-primary"
              : "border-border bg-background text-foreground hover:border-primary",
            className
          )}
        >
          {status === "WATCHED" ? (
            <Eye className="h-4 w-4" />
          ) : status === "PLAN_TO_WATCH" ? (
            <BookmarkCheck className="h-4 w-4" />
          ) : (
            <BookmarkPlus className="h-4 w-4 text-primary" />
          )}
          <span>
            {status === "WATCHED"
              ? "Watched"
              : status === "PLAN_TO_WATCH"
                ? "In Watchlist"
                : "Watchlist"}
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center">
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={() => setWatchStatus("PLAN_TO_WATCH")}
        >
          <BookmarkPlus className="h-4 w-4" />
          Plan to Watch
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={() => setWatchStatus("WATCHED")}
        >
          <Eye className="h-4 w-4" />
          Mark as Watched
        </DropdownMenuItem>
        {status && (
          <DropdownMenuItem
            className="cursor-pointer text-destructive focus:text-destructive"
            onClick={remove}
          >
            Remove from Watchlist
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
