"use client";

import {
  ImagePlus,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Trash2,
  RefreshCw,
  Image as ImageIcon,
  AlertTriangle,
} from "lucide-react";
import { useBanners } from "@/hooks/useBanners";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { BannerRecord } from "@/services/client/banner.client";

function formatDisplayDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function getBannerWindowState(banner: BannerRecord): {
  label: string;
  className: string;
} {
  if (!banner.isActive) {
    return {
      label: "Disabled",
      className: "border-border bg-muted text-muted-foreground",
    };
  }
  const now = Date.now();
  const start = banner.startDate ? new Date(banner.startDate).getTime() : null;
  const end = banner.endDate ? new Date(banner.endDate).getTime() : null;

  if (start && start > now) {
    return {
      label: "Scheduled",
      className:
        "border-transparent bg-amber-500/15 text-amber-800 dark:text-amber-300",
    };
  }
  if (end && end < now) {
    return {
      label: "Expired",
      className: "border-border bg-muted text-muted-foreground",
    };
  }
  return {
    label: "Active",
    className:
      "border-transparent bg-primary/15 text-primary dark:bg-primary/20 dark:text-primary",
  };
}

function formatScheduleRange(banner: BannerRecord): string {
  const start = formatDisplayDate(banner.startDate);
  const end = formatDisplayDate(banner.endDate);
  if (!start && !end) return "Always Active (No date limit)";
  if (start && end) return `${start} → ${end}`;
  if (start) return `From ${start}`;
  return `Until ${end}`;
}

export function BannersManager() {
  const {
    banners,
    movies,
    isLoading,
    error,
    busyId,
    modalOpen,
    setModalOpen,
    editingId,
    values,
    errors,
    isSubmitting,
    deleteTarget,
    setDeleteTarget,
    openCreateModal,
    openEditModal,
    setField,
    handleSubmit,
    toggleActive,
    moveBanner,
    confirmDelete,
    reload,
  } = useBanners();

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className={cn(TYPOGRAPHY.h2, "text-foreground")}>
            Promotional Banners
          </h1>
          <p className={cn(TYPOGRAPHY.bodySm, "mt-1 text-muted-foreground")}>
            Schedule homepage hero banners, linked movies, CTAs, and display
            order ·{" "}
            <span className={TYPOGRAPHY.code}>{ROUTES.ADMIN.BANNERS}</span>
          </p>
        </div>

        <Button
          type="button"
          className="rounded-full"
          onClick={openCreateModal}
        >
          <ImagePlus className="mr-1.5 h-4 w-4" />
          Add Banner
        </Button>
      </div>

      {/* Error Banner */}
      {error && (
        <Alert variant="destructive">
          <AlertDescription className="flex items-center justify-between gap-4">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={reload}>
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Banner Slots List */}
      <div className="grid grid-cols-1 gap-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 md:flex-row md:items-center md:justify-between"
            >
              <div className="flex items-center gap-4">
                <Skeleton className="h-10 w-6" />
                <Skeleton className="h-24 w-40 rounded-lg" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-4 w-64" />
                  <Skeleton className="h-3 w-36" />
                </div>
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-9 w-16 rounded-full" />
                <Skeleton className="h-9 w-24 rounded-full" />
              </div>
            </div>
          ))
        ) : banners.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card px-6 py-16 text-center">
            <div className="mx-auto flex max-w-sm flex-col items-center gap-2 text-muted-foreground">
              <ImageIcon className="h-9 w-9 opacity-50" />
              <p className={cn(TYPOGRAPHY.label, "text-foreground")}>
                No promotional banners configured
              </p>
              <p className={TYPOGRAPHY.bodyXs}>
                Create a homepage hero banner and link it to a featured movie.
              </p>
              <Button
                type="button"
                className="mt-2 rounded-full"
                onClick={openCreateModal}
              >
                <ImagePlus className="mr-1.5 h-4 w-4" />
                Add First Banner
              </Button>
            </div>
          </div>
        ) : (
          banners.map((banner, index) => {
            const state = getBannerWindowState(banner);
            const linkedTitle =
              banner.movieId && typeof banner.movieId === "object"
                ? banner.movieId.title
                : null;
            const isBusy = busyId === banner._id;

            return (
              <article
                key={banner._id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm transition-colors hover:border-foreground/20 md:flex-row md:items-center"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  {/* Reorder Controls + Slot Index */}
                  <div className="flex items-center gap-1.5 sm:flex-col sm:gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveBanner(index, -1)}
                      aria-label="Move banner up"
                      className="cursor-pointer rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <GripVertical className="h-4 w-4" />
                      <span
                        className={cn(
                          TYPOGRAPHY.meta,
                          "font-mono tabular-nums"
                        )}
                      >
                        #{String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={index === banners.length - 1}
                      onClick={() => moveBanner(index, 1)}
                      aria-label="Move banner down"
                      className="cursor-pointer rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Typographic Spotlight Preview */}
                  <div className="relative flex aspect-video w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-editorial p-3 text-center text-editorial-foreground sm:w-44">
                    <span className="line-clamp-2 font-display text-xs font-bold tracking-tight">
                      {banner.title}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className={cn(TYPOGRAPHY.h4, "text-foreground")}>
                        {banner.title}
                      </h2>
                      <Badge
                        variant="outline"
                        className={cn(
                          "rounded-full px-2.5 py-0.5",
                          state.className
                        )}
                      >
                        {state.label}
                      </Badge>
                    </div>

                    <p
                      className={cn(
                        TYPOGRAPHY.bodyXs,
                        "mt-1 text-muted-foreground"
                      )}
                    >
                      {linkedTitle ? (
                        <>
                          Linked Movie:{" "}
                          <span className="font-medium text-primary">
                            {linkedTitle}
                          </span>
                        </>
                      ) : (
                        "Standalone Promotional Banner"
                      )}
                      {banner.ctaLabel ? ` · CTA: "${banner.ctaLabel}"` : ""}
                    </p>

                    <p
                      className={cn(
                        TYPOGRAPHY.meta,
                        "mt-1 font-mono text-muted-foreground"
                      )}
                    >
                      {formatScheduleRange(banner)}
                    </p>
                  </div>
                </div>

                {/* Slot Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                    onClick={() => openEditModal(banner)}
                  >
                    Edit
                  </Button>

                  <Button
                    type="button"
                    variant={banner.isActive ? "secondary" : "default"}
                    size="sm"
                    className="rounded-full"
                    disabled={isBusy}
                    onClick={() => toggleActive(banner)}
                  >
                    {banner.isActive ? "Disable" : "Activate Now"}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="rounded-full text-muted-foreground hover:text-destructive"
                    disabled={isBusy}
                    onClick={() => setDeleteTarget(banner)}
                    aria-label={`Delete ${banner.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Add / Edit Banner Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Promotional Banner" : "Add Promotional Banner"}
            </DialogTitle>
            <DialogDescription>
              Configure hero artwork, linked movie, call-to-action, and
              scheduling window.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
            <DialogBody className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="banner-title">Banner Title *</Label>
                  <Input
                    id="banner-title"
                    value={values.title}
                    onChange={(e) => setField("title", e.target.value)}
                    placeholder="e.g. Lagos Neo-Noir Spotlight"
                  />
                  {errors.title && (
                    <p className={cn(TYPOGRAPHY.bodyXs, "text-destructive")}>
                      {errors.title}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="banner-subtitle">Subtitle (Optional)</Label>
                  <Input
                    id="banner-subtitle"
                    value={values.subtitle}
                    onChange={(e) => setField("subtitle", e.target.value)}
                    placeholder="Short editorial hook shown under the title"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label>Linked Movie (Optional)</Label>
                  <Select
                    value={values.movieId || "NONE"}
                    onValueChange={(v) =>
                      setField("movieId", v === "NONE" ? "" : v)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a movie..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NONE">
                        None (Standalone Banner)
                      </SelectItem>
                      {movies.map((m) => (
                        <SelectItem key={m._id} value={m._id}>
                          {m.title} ({m.publicationStatus})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="banner-desktop-url">
                    Desktop Image URL (16:9) *
                  </Label>
                  <Input
                    id="banner-desktop-url"
                    value={values.desktopImageUrl}
                    onChange={(e) =>
                      setField("desktopImageUrl", e.target.value)
                    }
                    placeholder="https://..."
                  />
                  {errors.desktopImageUrl && (
                    <p className={cn(TYPOGRAPHY.bodyXs, "text-destructive")}>
                      {errors.desktopImageUrl}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="banner-mobile-url">
                    Mobile Image URL (Optional)
                  </Label>
                  <Input
                    id="banner-mobile-url"
                    value={values.mobileImageUrl}
                    onChange={(e) => setField("mobileImageUrl", e.target.value)}
                    placeholder="https://..."
                  />
                  {errors.mobileImageUrl && (
                    <p className={cn(TYPOGRAPHY.bodyXs, "text-destructive")}>
                      {errors.mobileImageUrl}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="banner-cta-label">CTA Label (Optional)</Label>
                  <Input
                    id="banner-cta-label"
                    value={values.ctaLabel}
                    onChange={(e) => setField("ctaLabel", e.target.value)}
                    placeholder="e.g. Explore Release"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="banner-cta-link">CTA Link (Optional)</Label>
                  <Input
                    id="banner-cta-link"
                    value={values.ctaLink}
                    onChange={(e) => setField("ctaLink", e.target.value)}
                    placeholder="https://..."
                  />
                  {errors.ctaLink && (
                    <p className={cn(TYPOGRAPHY.bodyXs, "text-destructive")}>
                      {errors.ctaLink}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="banner-start-date">
                    Start Date (Optional)
                  </Label>
                  <Input
                    id="banner-start-date"
                    type="date"
                    value={values.startDate}
                    onChange={(e) => setField("startDate", e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="banner-end-date">End Date (Optional)</Label>
                  <Input
                    id="banner-end-date"
                    type="date"
                    value={values.endDate}
                    onChange={(e) => setField("endDate", e.target.value)}
                  />
                  {errors.endDate && (
                    <p className={cn(TYPOGRAPHY.bodyXs, "text-destructive")}>
                      {errors.endDate}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="banner-order">Display Order</Label>
                  <Input
                    id="banner-order"
                    type="number"
                    value={values.displayOrder}
                    onChange={(e) => setField("displayOrder", e.target.value)}
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-border px-3.5 py-2.5 self-end">
                  <Label htmlFor="banner-active" className="cursor-pointer">
                    Active Status
                  </Label>
                  <Switch
                    id="banner-active"
                    checked={values.isActive}
                    onCheckedChange={(checked) => setField("isActive", checked)}
                  />
                </div>
              </div>
            </DialogBody>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? "Saving..."
                  : editingId
                    ? "Save Changes"
                    : "Save Banner"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Delete Banner
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to remove &ldquo;{deleteTarget?.title}
              &rdquo;? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <p className={cn(TYPOGRAPHY.bodySm, "text-muted-foreground")}>
              The linked movie itself will not be affected.
            </p>
          </DialogBody>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={busyId === deleteTarget?._id}
              onClick={confirmDelete}
            >
              Confirm Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
