"use client";

import { useState } from "react";
import { Gift, Lock, Sparkles, Zap } from "lucide-react";
import type { BucketAccentColor } from "@/services/client/release-bucket.client";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface MysteryBoxCardProps {
  title: string;
  badgeText: string;
  dateRange?: string | null;
  teaserClues: string;
  itemCount: number;
  hasClash?: boolean;
  accentColor?: BucketAccentColor;
  children: React.ReactNode;
}

const ACCENT_THEMES: Record<
  BucketAccentColor,
  {
    border: string;
    glow: string;
    ribbon: string;
    badge: string;
    iconBox: string;
    button: string;
  }
> = {
  AMBER: {
    border: "border-amber-500/40 hover:border-amber-400",
    glow: "bg-amber-500/25",
    ribbon: "from-amber-500/20 via-amber-500/5 to-transparent",
    badge:
      "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300",
    iconBox:
      "border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-300",
    button: "bg-amber-500 text-zinc-950 hover:bg-amber-400",
  },
  EMERALD: {
    border: "border-emerald-500/40 hover:border-emerald-400",
    glow: "bg-emerald-500/25",
    ribbon: "from-emerald-500/20 via-emerald-500/5 to-transparent",
    badge:
      "border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    iconBox:
      "border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
    button: "bg-emerald-500 text-zinc-950 hover:bg-emerald-400",
  },
  SKY: {
    border: "border-sky-500/40 hover:border-sky-400",
    glow: "bg-sky-500/25",
    ribbon: "from-sky-500/20 via-sky-500/5 to-transparent",
    badge: "border-sky-500/40 bg-sky-500/15 text-sky-700 dark:text-sky-300",
    iconBox: "border-sky-500/40 bg-sky-500/15 text-sky-600 dark:text-sky-300",
    button: "bg-sky-500 text-zinc-950 hover:bg-sky-400",
  },
  VIOLET: {
    border: "border-violet-500/40 hover:border-violet-400",
    glow: "bg-violet-500/25",
    ribbon: "from-violet-500/20 via-violet-500/5 to-transparent",
    badge:
      "border-violet-500/40 bg-violet-500/15 text-violet-700 dark:text-violet-300",
    iconBox:
      "border-violet-500/40 bg-violet-500/15 text-violet-600 dark:text-violet-300",
    button: "bg-violet-500 text-white hover:bg-violet-400",
  },
  ROSE: {
    border: "border-rose-500/40 hover:border-rose-400",
    glow: "bg-rose-500/25",
    ribbon: "from-rose-500/20 via-rose-500/5 to-transparent",
    badge:
      "border-rose-500/40 bg-rose-500/15 text-rose-700 dark:text-rose-300",
    iconBox:
      "border-rose-500/40 bg-rose-500/15 text-rose-600 dark:text-rose-300",
    button: "bg-rose-500 text-white hover:bg-rose-400",
  },
};

export function MysteryBoxCard({
  title,
  badgeText,
  dateRange,
  teaserClues,
  itemCount,
  hasClash = false,
  accentColor = "AMBER",
  children,
}: MysteryBoxCardProps) {
  const [open, setOpen] = useState(false);
  const theme = ACCENT_THEMES[accentColor] ?? ACCENT_THEMES.AMBER;

  return (
    <>
      {/* Sealed Mystery Box Tile */}
      <Card
        onClick={() => setOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={cn(
          "group relative flex h-full cursor-pointer flex-col justify-between overflow-hidden border-2 bg-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl",
          theme.border
        )}
      >
        {/* Top Diagonal Mystery Ribbon */}
        <div
          className={cn(
            "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-80 transition-opacity group-hover:opacity-100",
            theme.ribbon
          )}
        />

        {/* Ambient Glow */}
        <div
          className={cn(
            "pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full blur-3xl transition-transform duration-500 group-hover:scale-125",
            theme.glow
          )}
        />

        {/* Dashed Seal Crosshair */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-border/50"
        />

        <CardContent className="relative z-10 flex flex-1 flex-col justify-between gap-5 p-5">
          {/* Top Row: Badge + Clash */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge
              variant="outline"
              className={cn(
                "font-mono text-[10px] font-bold uppercase tracking-wider",
                theme.badge
              )}
            >
              {badgeText}
            </Badge>
            {hasClash ? (
              <Badge className="gap-1 bg-destructive px-2 py-0.5 text-[10px] font-bold uppercase text-destructive-foreground">
                <Zap className="h-3 w-3" />
                Clash
              </Badge>
            ) : (
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-muted-foreground">
                <Lock className="h-3 w-3" />
                Sealed
              </span>
            )}
          </div>

          {/* Centerpiece Vault Icon + Title */}
          <div className="flex flex-col items-center space-y-3 py-3 text-center">
            <div
              className={cn(
                "relative flex h-16 w-16 items-center justify-center rounded-2xl border-2 shadow-inner transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110",
                theme.iconBox
              )}
            >
              <Gift className="h-8 w-8" />
              <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-foreground px-1.5 font-mono text-[11px] font-extrabold text-background shadow">
                {itemCount}
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="font-display text-lg font-extrabold tracking-tight text-foreground">
                {title}
              </h3>
              {dateRange && (
                <p className="font-mono text-xs font-semibold text-primary">
                  {dateRange}
                </p>
              )}
            </div>

            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {teaserClues}
            </p>
          </div>

          {/* Bottom Action */}
          <Button
            type="button"
            size="sm"
            className={cn(
              "w-full gap-1.5 font-semibold shadow-sm transition-transform group-hover:scale-[1.02]",
              theme.button
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Unbox {itemCount} {itemCount === 1 ? "Reveal" : "Reveals"}
          </Button>
        </CardContent>
      </Card>

      {/* Celebratory Unbox Modal */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-4xl p-0 overflow-hidden">
          <DialogHeader className="relative overflow-hidden border-b border-border bg-card px-6 py-6 text-card-foreground">
            <div
              className={cn(
                "pointer-events-none absolute inset-0 bg-gradient-to-br opacity-90",
                theme.ribbon
              )}
            />
            <div
              className={cn(
                "pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full blur-3xl",
                theme.glow
              )}
            />
            <div className="relative z-10 space-y-2 pr-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className={cn(
                    "font-mono text-[10px] font-bold uppercase tracking-wider",
                    theme.badge
                  )}
                >
                  {badgeText}
                </Badge>
                {dateRange && (
                  <span className="font-mono text-xs text-muted-foreground">
                    {dateRange}
                  </span>
                )}
                {hasClash && (
                  <Badge className="gap-1 bg-destructive px-2 py-0.5 text-[10px] font-bold uppercase text-destructive-foreground">
                    <Zap className="h-3 w-3" />
                    Box Office Clash
                  </Badge>
                )}
              </div>
              <DialogTitle className="font-display text-2xl font-extrabold text-foreground">
                {title}
              </DialogTitle>
              <DialogDescription className="text-muted-foreground">
                {teaserClues}
              </DialogDescription>
            </div>
          </DialogHeader>

          <DialogBody className="animate-mystery-unbox bg-background p-6">
            {children}
          </DialogBody>
        </DialogContent>
      </Dialog>
    </>
  );
}
