"use client";

import { ExternalLink, Film, Play, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";

function toEmbedUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    const host = url.hostname.replace(/^www\./, "");

    if (host === "youtu.be") {
      const id = url.pathname.slice(1).split("/")[0];
      return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : null;
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      if (url.pathname.startsWith("/shorts/")) {
        const id = url.pathname.split("/")[2];
        return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : null;
      }
      if (url.pathname.startsWith("/embed/")) {
        return rawUrl;
      }
      const id = url.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}?autoplay=1` : null;
    }

    if (host === "vimeo.com") {
      const id = url.pathname.slice(1).split("/")[0];
      return id ? `https://player.vimeo.com/video/${id}?autoplay=1` : null;
    }

    return null;
  } catch {
    return null;
  }
}

interface TrailerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  trailerUrl?: string | null;
}

export function TrailerModal({
  open,
  onOpenChange,
  title,
  trailerUrl,
}: TrailerModalProps) {
  const embedUrl = trailerUrl ? toEmbedUrl(trailerUrl) : null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden sm:max-w-3xl">
        {/* Decorative cinematic glow behind header */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-primary/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-indigo-500/15 blur-3xl"
        />

        <DialogHeader className="relative">
          <div className="mb-1 inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary ring-1 ring-primary/25">
            <Sparkles className="h-2.5 w-2.5" />
            Official Trailer
          </div>
          <DialogTitle className="font-display">{title}</DialogTitle>
          <DialogDescription>
            Preview promotional footage and theatrical teasers.
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="relative">
          {embedUrl ? (
            <div className="group relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-black shadow-2xl shadow-primary/10">
              {/* Corner accent lines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-3 z-10 h-6 w-6 border-l-2 border-t-2 border-primary/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 right-3 z-10 h-6 w-6 border-b-2 border-r-2 border-primary/60 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              />
              <iframe
                src={embedUrl}
                title={`${title} Trailer`}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : trailerUrl ? (
            <div className="relative flex flex-col items-center justify-center gap-4 overflow-hidden rounded-xl border border-border bg-gradient-to-br from-muted/60 to-muted/20 p-10 text-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/15 blur-3xl"
              />
              <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/15 ring-1 ring-primary/30">
                <Film className="h-8 w-8 text-primary" />
              </div>
              <p
                className={cn(
                  TYPOGRAPHY.bodySm,
                  "relative max-w-sm text-muted-foreground"
                )}
              >
                This trailer is hosted externally — click below to open it in a
                new tab.
              </p>
              <Button asChild className="group relative rounded-full shadow-lg shadow-primary/20">
                <a href={trailerUrl} target="_blank" rel="noopener noreferrer">
                  <Play className="mr-1.5 h-4 w-4 fill-current" />
                  Watch Video
                  <ExternalLink className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </Button>
            </div>
          ) : (
            <div className="relative flex flex-col items-center justify-center gap-3 overflow-hidden rounded-xl border border-dashed border-border bg-muted/30 p-10 text-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-muted-foreground/5 blur-3xl"
              />
              <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-muted ring-1 ring-border">
                <Film className="h-8 w-8 text-muted-foreground/60" />
              </div>
              <p
                className={cn(
                  TYPOGRAPHY.bodySm,
                  "relative max-w-sm text-muted-foreground"
                )}
              >
                No trailer URL has been added for this title yet — check back
                soon.
              </p>
            </div>
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}