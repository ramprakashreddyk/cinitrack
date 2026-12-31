"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function TrailerModal({
  trailerKey,
  movieTitle,
  variant = "button",
}: {
  trailerKey: string;
  movieTitle: string;
  variant?: "button" | "icon" | "hero";
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {variant === "icon" ? (
          <button
            type="button"
            title={`Watch ${movieTitle} trailer`}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-600 transition-colors hover:bg-rose-600 hover:text-white"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
          </button>
        ) : variant === "hero" ? (
          <Button
            type="button"
            size="sm"
            className="rounded-full bg-rose-600 text-white shadow-md shadow-rose-950/30 hover:bg-rose-500"
          >
            <Play className="mr-1.5 h-3.5 w-3.5 fill-current" />
            Watch Trailer
          </Button>
        ) : (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="rounded-full border-rose-200 bg-rose-50/70 text-rose-700 hover:bg-rose-100"
          >
            <Play className="mr-1.5 h-3.5 w-3.5 fill-current" />
            Trailer
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-3xl overflow-hidden border-neutral-800 bg-neutral-950 p-0 text-white">
        <DialogHeader className="border-b border-neutral-800 px-5 py-3.5">
          <DialogTitle className="text-base font-semibold text-white">
            {movieTitle} — Official Trailer
          </DialogTitle>
        </DialogHeader>
        <div className="aspect-video w-full bg-black">
          {open && (
            <iframe
              src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&rel=0`}
              title={`${movieTitle} Trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
