"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ExternalLink,
  Megaphone,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import {
  announcementClient,
  type AnnouncementMovieRef,
  type AnnouncementRecord,
} from "@/services/client/announcement.client";
import { movieClient, type MovieRecord } from "@/services/client/movie.client";
import { ROUTES } from "@/config/routes";
import { COLOR_TOKENS } from "@/constants/colors";
import { TYPOGRAPHY } from "@/constants/typography";
import { HttpClientError } from "@/lib/http/client";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AnnouncementType } from "@/types";

const ANNOUNCEMENT_TYPES: { value: AnnouncementType; label: string }[] = [
  { value: "GENERAL", label: "Breaking / General" },
  { value: "TITLE_CHANGE", label: "Title Reveal" },
  { value: "POSTER", label: "First Look" },
  { value: "TRAILER", label: "Trailer Launch" },
  { value: "CAST_UPDATE", label: "Cast Update" },
  { value: "CREW_UPDATE", label: "Crew / Teaser Update" },
  { value: "RELEASE_UPDATE", label: "Release Date Update" },
  { value: "AWARD", label: "Award / Milestone" },
];

export function AnnouncementsManager() {
  const [items, setItems] = useState<AnnouncementRecord[]>([]);
  const [movies, setMovies] = useState<MovieRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal state
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<AnnouncementType>("GENERAL");
  const [headline, setHeadline] = useState("");
  const [body, setBody] = useState("");
  const [externalLink, setExternalLink] = useState("");
  const [movieId, setMovieId] = useState<string>("NONE");
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [annList, movieRes] = await Promise.all([
        announcementClient.listAllAdmin(),
        movieClient.listPaged({ page: 1, limit: 50 }),
      ]);
      setItems(annList);
      setMovies(movieRes.items);
    } catch (err) {
      setError(
        err instanceof HttpClientError
          ? err.message
          : "Failed to load announcements"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!headline.trim()) {
      toast.error("Headline is required");
      return;
    }
    setSaving(true);
    try {
      const created = await announcementClient.createStandalone({
        type,
        headline: headline.trim(),
        body: body.trim() || undefined,
        externalLink: externalLink.trim() || undefined,
        movieId: movieId === "NONE" ? null : movieId,
        isPublished,
      });
      setItems((prev) => [created, ...prev]);
      setOpen(false);
      setHeadline("");
      setBody("");
      setExternalLink("");
      setMovieId("NONE");
      setIsPublished(true);
      toast.success("Announcement posted");
    } catch (err) {
      toast.error(
        err instanceof HttpClientError
          ? err.message
          : "Failed to post announcement"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleTogglePublish(item: AnnouncementRecord) {
    try {
      const updated = await announcementClient.updateStandalone(item._id, {
        isPublished: !item.isPublished,
      });
      setItems((prev) =>
        prev.map((x) => (x._id === item._id ? updated : x))
      );
      toast.success(
        updated.isPublished ? "Announcement published" : "Moved to draft"
      );
    } catch {
      toast.error("Failed to update status");
    }
  }

  async function handleDelete(id: string) {
    try {
      await announcementClient.removeStandalone(id);
      setItems((prev) => prev.filter((x) => x._id !== id));
      toast.success("Announcement deleted");
    } catch {
      toast.error("Failed to delete announcement");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className={TYPOGRAPHY.h2}>Breaking Announcements</h1>
          <p className={TYPOGRAPHY.bodySm}>
            Post instant movie updates, teaser drops, or title reveals — even
            without a full movie entry ·{" "}
            <span className={TYPOGRAPHY.code}>
              {ROUTES.ADMIN.ANNOUNCEMENTS}
            </span>
          </p>
        </div>

        <Button
          onClick={() => setOpen(true)}
          className="rounded-full px-5 w-full sm:w-auto"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Post Announcement
        </Button>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription className="flex items-center justify-between gap-4">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={load}>
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <Card className="overflow-hidden border-border bg-card shadow-sm">
        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center text-muted-foreground">
            <Megaphone className="h-8 w-8 opacity-50" />
            <p className={TYPOGRAPHY.bodySm}>
              No announcements posted yet. Click &quot;Post Announcement&quot;
              to break news immediately.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {items.map((item) => {
              const movie =
                item.movieId && typeof item.movieId === "object"
                  ? (item.movieId as AnnouncementMovieRef)
                  : null;
              return (
                <div
                  key={item._id}
                  className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] font-semibold uppercase",
                          item.isPublished
                            ? COLOR_TOKENS.successBadge
                            : COLOR_TOKENS.warningBadge
                        )}
                      >
                        {item.isPublished ? "Published" : "Draft"}
                      </Badge>
                      <Badge variant="secondary" className="text-[10px]">
                        {ANNOUNCEMENT_TYPES.find((t) => t.value === item.type)
                          ?.label ?? item.type}
                      </Badge>
                      {movie ? (
                        <Badge
                          variant="outline"
                          className="border-primary/30 bg-primary/10 text-[10px] text-primary"
                        >
                          Linked: {movie.title}
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-[10px]">
                          Standalone Update
                        </Badge>
                      )}
                    </div>

                    <p className="font-display text-base font-bold text-foreground">
                      {item.headline}
                    </p>
                    {item.body && (
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {item.body}
                      </p>
                    )}
                    {item.externalLink && (
                      <a
                        href={item.externalLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-primary hover:underline"
                      >
                        Source Link
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleTogglePublish(item)}
                      className="rounded-full text-xs"
                    >
                      {item.isPublished ? "Unpublish" : "Publish"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      aria-label="Delete announcement"
                      onClick={() => handleDelete(item._id)}
                      className="h-8 w-8 rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Post Breaking Announcement</DialogTitle>
            <DialogDescription>
              Publish a quick update directly to the homepage Mystery Box —
              linking a movie is completely optional.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreate}>
            <DialogBody className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Announcement Type</Label>
                  <Select
                    value={type}
                    onValueChange={(v) => setType(v as AnnouncementType)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ANNOUNCEMENT_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Link to Movie (Optional)</Label>
                  <Select value={movieId} onValueChange={setMovieId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Standalone (No movie)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NONE">
                        Standalone (No linked movie)
                      </SelectItem>
                      {movies.map((m) => (
                        <SelectItem key={m._id} value={m._id}>
                          {m.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ann-headline">Headline *</Label>
                <Input
                  id="ann-headline"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. SSMB29 First Glimpse Drops Tomorrow at 10 AM!"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ann-body">Details (Optional)</Label>
                <Textarea
                  id="ann-body"
                  rows={3}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Short context or update details..."
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ann-link">External Link (Optional)</Label>
                <Input
                  id="ann-link"
                  type="url"
                  value={externalLink}
                  onChange={(e) => setExternalLink(e.target.value)}
                  placeholder="https://youtube.com/... or X/Instagram post"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 p-3">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Publish Immediately
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Show live inside the Homepage Mystery Box right away.
                  </p>
                </div>
                <Switch
                  checked={isPublished}
                  onCheckedChange={setIsPublished}
                />
              </div>
            </DialogBody>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Posting..." : "Post Announcement"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
