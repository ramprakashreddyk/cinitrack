"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Film,
  Eye,
  AlertTriangle,
  X,
  Megaphone,
  Loader2,
  CheckCircle2,
  Globe,
} from "lucide-react";
import { useMovieForm } from "@/hooks/useMovieForm";
import { RELEASE_STATUSES_BY_TYPE } from "@/constants/movie-status";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { TalentCombobox } from "@/components/admin/people/talent-combobox";
import { CompanyCombobox } from "@/components/admin/companies/company-combobox";
import {
  announcementClient,
  type AnnouncementRecord,
} from "@/services/client/announcement.client";
import {
  releaseBucketClient,
  type BucketAccentColor,
  type ReleaseBucketRecord,
} from "@/services/client/release-bucket.client";
import { toast } from "@/components/ui/toaster";
import { BOX_OFFICE_VERDICT_OPTIONS } from "@/lib/box-office-verdict";
import {
  CURRENCY_OPTIONS,
  formatCompactCurrency,
  parseCompactAmount,
} from "@/lib/currency-input";
import type {
  BoxOfficeVerdict,
  GlobalReleaseStatus,
  MovieDepartment,
  MovieReleaseStatus,
  ProductionType,
  ReleaseType,
  AnnouncementType,
} from "@/types";

const PRODUCTION_TYPES: { value: ProductionType; label: string }[] = [
  { value: "THEATRICAL", label: "Theatrical" },
  { value: "DIGITAL_STREAMING", label: "Digital Streaming (OTT)" },
  { value: "FESTIVAL_PREMIERE", label: "Festival Premiere" },
  { value: "PHYSICAL_MEDIA", label: "Physical Media" },
  { value: "HYBRID", label: "Hybrid" },
];

const GLOBAL_STATUSES: { value: GlobalReleaseStatus; label: string }[] = [
  { value: "PLANNED", label: "Planned" },
  { value: "UPCOMING", label: "Upcoming" },
  { value: "NOW_SHOWING", label: "Now Showing" },
  { value: "RELEASED", label: "Released" },
  { value: "POSTPONED", label: "Postponed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const DEPARTMENTS: { value: MovieDepartment; label: string }[] = [
  { value: "DIRECTING", label: "Directing" },
  { value: "ACTING", label: "Acting" },
  { value: "WRITING", label: "Writing" },
  { value: "PRODUCTION", label: "Production" },
  { value: "MUSIC", label: "Music" },
  { value: "CAMERA", label: "Cinematography" },
  { value: "EDITING", label: "Editing" },
  { value: "CREW", label: "Crew" },
];

const RELEASE_TYPES: { value: ReleaseType; label: string }[] = [
  { value: "THEATRICAL", label: "Theatrical" },
  { value: "DIGITAL_STREAMING", label: "Digital Streaming" },
  { value: "FESTIVAL_PREMIERE", label: "Festival Premiere" },
  { value: "PHYSICAL_MEDIA", label: "Physical Media" },
];

const ANNOUNCEMENT_TYPES: { value: AnnouncementType; label: string; color: string }[] = [
  { value: "GENERAL",        label: "General News",    color: "bg-blue-500/15 text-blue-700 dark:text-blue-300" },
  { value: "TRAILER",        label: "Trailer",         color: "bg-red-500/15 text-red-700 dark:text-red-300" },
  { value: "CAST_UPDATE",    label: "Cast Update",     color: "bg-purple-500/15 text-purple-700 dark:text-purple-300" },
  { value: "RELEASE_UPDATE", label: "Release Update",  color: "bg-orange-500/15 text-orange-700 dark:text-orange-300" },
  { value: "POSTER",         label: "Poster Drop",     color: "bg-pink-500/15 text-pink-700 dark:text-pink-300" },
  { value: "CREW_UPDATE",    label: "Crew Update",     color: "bg-teal-500/15 text-teal-700 dark:text-teal-300" },
  { value: "TITLE_CHANGE",   label: "Title Change",    color: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-300" },
  { value: "AWARD",          label: "Award",           color: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
];

function formatEnumLabel(val: string): string {
  return val
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function slugPreview(title: string): string {
  return (
    title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "movie-slug"
  );
}

interface MovieEditorProps {
  movieId?: string;
}

export function MovieEditor({ movieId }: MovieEditorProps) {
  const {
    isEdit,
    movieMeta,
    masterData,
    values,
    errors,
    credits,
    releases,
    isLoading,
    isSubmitting,
    loadError,
    setField,
    toggleGenre,
    toggleLanguage,
    addProductionCompany,
    removeProductionCompany,
    addCreditRow,
    removeCreditRow,
    addReleaseRow,
    removeReleaseRow,
    saveMovie,
    changePublicationStatus,
  } = useMovieForm(movieId);

  // Inline credit draft state
  const [creditPersonId, setCreditPersonId] = useState("");
  const [creditPersonName, setCreditPersonName] = useState("");
  const [creditDepartment, setCreditDepartment] =
    useState<MovieDepartment>("DIRECTING");
  const [creditRole, setCreditRole] = useState("Director");
  const [creditCharacter, setCreditCharacter] = useState("");
  const [creditIsLead, setCreditIsLead] = useState(false);

  // Inline release draft state
  const [relCountryId, setRelCountryId] = useState("");
  const [relCountryLabel, setRelCountryLabel] = useState("");
  const [relType, setRelType] = useState<ReleaseType>("THEATRICAL");
  const [relDate, setRelDate] = useState("");
  const [relPrecision, setRelPrecision] = useState<"EXACT" | "MONTH" | "QUARTER" | "YEAR" | "TBD">("EXACT");
  const [relWindow, setRelWindow] = useState("");
  const [relStatus, setRelStatus] = useState<MovieReleaseStatus>("UPCOMING");
  const [relCert, setRelCert] = useState("");
  const [relDistributorId, setRelDistributorId] = useState("");
  const [relDistributorName, setRelDistributorName] = useState("");
  const [relPlatform, setRelPlatform] = useState("");

  // Archive confirmation dialog
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);

  // ── Announcements ──────────────────────────────────────────────────────────
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(false);
  const [annType, setAnnType] = useState<AnnouncementType>("GENERAL");
  const [annHeadline, setAnnHeadline] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annImageUrl, setAnnImageUrl] = useState("");
  const [annExternalLink, setAnnExternalLink] = useState("");
  const [annPublish, setAnnPublish] = useState(true);
  const [annSubmitting, setAnnSubmitting] = useState(false);

  // Load existing announcements when editing
  useEffect(() => {
    if (!movieId) return;
    setAnnouncementsLoading(true);
    announcementClient
      .listForMovie(movieId)
      .then(setAnnouncements)
      .catch(() => {/* silent — not critical */})
      .finally(() => setAnnouncementsLoading(false));
  }, [movieId]);

  // ── Festival Buckets ──────────────────────────────────────────────────────
  const [festivalBuckets, setFestivalBuckets] = useState<ReleaseBucketRecord[]>(
    []
  );
  const [newBucketOpen, setNewBucketOpen] = useState(false);
  const [newBucketName, setNewBucketName] = useState("");
  const [newBucketTagline, setNewBucketTagline] = useState("");
  const [newBucketStart, setNewBucketStart] = useState("");
  const [newBucketEnd, setNewBucketEnd] = useState("");
  const [newBucketColor, setNewBucketColor] =
    useState<BucketAccentColor>("AMBER");
  const [creatingBucket, setCreatingBucket] = useState(false);

  useEffect(() => {
    releaseBucketClient
      .list(false)
      .then(setFestivalBuckets)
      .catch(() => {});
  }, []);

  const handleAddAnnouncement = useCallback(async () => {
    if (!movieId || !annHeadline.trim()) return;
    setAnnSubmitting(true);
    try {
      const created = await announcementClient.create(movieId, {
        type: annType,
        headline: annHeadline.trim(),
        body: annBody.trim() || undefined,
        imageUrl: annImageUrl.trim() || undefined,
        externalLink: annExternalLink.trim() || undefined,
        isPublished: annPublish,
      });
      setAnnouncements((prev) => [created, ...prev]);
      setAnnHeadline("");
      setAnnBody("");
      setAnnImageUrl("");
      setAnnExternalLink("");
      toast.success("Announcement added");
    } catch {
      toast.error("Failed to add announcement");
    } finally {
      setAnnSubmitting(false);
    }
  }, [movieId, annType, annHeadline, annBody, annImageUrl, annExternalLink, annPublish]);

  const handleDeleteAnnouncement = useCallback(async (announcementId: string) => {
    if (!movieId) return;
    try {
      await announcementClient.remove(movieId, announcementId);
      setAnnouncements((prev) => prev.filter((a) => a._id !== announcementId));
      toast.success("Announcement removed");
    } catch {
      toast.error("Failed to remove announcement");
    }
  }, [movieId]);

  const handleTogglePublish = useCallback(async (ann: AnnouncementRecord) => {
    if (!movieId) return;
    try {
      const updated = await announcementClient.update(movieId, ann._id, {
        isPublished: !ann.isPublished,
      });
      setAnnouncements((prev) =>
        prev.map((a) => (a._id === ann._id ? updated : a))
      );
    } catch {
      toast.error("Failed to update announcement");
    }
  }, [movieId]);

  if (isLoading) {
    return (
      <div className="space-y-6 pb-24">
        <Skeleton className="h-12 w-72" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <Skeleton className="h-72 w-full rounded-2xl" />
            <Skeleton className="h-44 w-full rounded-2xl" />
            <Skeleton className="h-44 w-full rounded-2xl" />
          </div>
          <div className="space-y-6 lg:col-span-4">
            <Skeleton className="h-56 w-full rounded-2xl" />
            <Skeleton className="h-48 w-full rounded-2xl" />
            <Skeleton className="h-40 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="space-y-4 pb-24">
        <Link
          href={ROUTES.ADMIN.MOVIES}
          className={cn(
            TYPOGRAPHY.meta,
            "inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
          )}
        >
          <ArrowLeft className="h-4 w-4" />
          Movies Inventory
        </Link>
        <Alert variant="destructive">
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const handleAddCredit = () => {
    if (!creditPersonId) return;
    const ok = addCreditRow({
      personId: creditPersonId,
      personName: creditPersonName,
      department: creditDepartment,
      role: creditRole.trim() || formatEnumLabel(creditDepartment),
      characterName: creditCharacter.trim(),
      billingOrder: credits.length,
      isLead: creditIsLead,
    });
    if (ok) {
      setCreditPersonId("");
      setCreditPersonName("");
      setCreditCharacter("");
      setCreditIsLead(false);
    }
  };

  const handleAddRelease = async () => {
    const chosenCountryId = relCountryId || masterData?.countries[0]?._id || "";
    if (!chosenCountryId) return;
    const countryObj = masterData?.countries.find(
      (c) => c._id === chosenCountryId
    );
    const label =
      relCountryLabel ||
      (countryObj ? `${countryObj.code ?? ""} · ${countryObj.name}` : chosenCountryId);

    const ok = await addReleaseRow({
      countryId: chosenCountryId,
      countryLabel: label,
      releaseType: relType,
      releaseDate: relPrecision === "TBD" ? "" : relDate,
      releaseDatePrecision: relPrecision,
      expectedReleaseWindow: relPrecision !== "EXACT" ? relWindow : "",
      releaseStatus: relStatus,
      certification: relCert,
      distributorId: relDistributorId,
      distributorName: relDistributorName,
      streamingPlatform: relPlatform,
    });
    if (ok) {
      setRelCert("");
      setRelDistributorId("");
      setRelDistributorName("");
      setRelPlatform("");
      setRelWindow("");
    }
  };

  const allowedReleaseStatuses = RELEASE_STATUSES_BY_TYPE[relType];
  const pubStatus = movieMeta?.publicationStatus ?? "DRAFT";

  async function handleCreateBucket(e: React.FormEvent) {
    e.preventDefault();
    if (!newBucketName.trim() || !newBucketStart || !newBucketEnd) {
      toast.error("Festival name, start date, and end date are required");
      return;
    }
    setCreatingBucket(true);
    try {
      const created = await releaseBucketClient.create({
        name: newBucketName.trim(),
        tagline: newBucketTagline.trim() || null,
        startDate: newBucketStart,
        endDate: newBucketEnd,
        accentColor: newBucketColor,
        isActive: true,
      });
      setFestivalBuckets((prev) => [...prev, created]);
      setField("festivalBucketId", created._id);
      setNewBucketOpen(false);
      setNewBucketName("");
      setNewBucketTagline("");
      toast.success(`Festival bucket "${created.name}" created & selected`);
    } catch {
      toast.error("Failed to create festival bucket");
    } finally {
      setCreatingBucket(false);
    }
  }

  return (
    <div className="space-y-6 pb-10">
      {/* Top Editorial Studio Header */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-editorial p-6 text-editorial-foreground shadow-lg">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href={ROUTES.ADMIN.MOVIES}
                className="inline-flex items-center gap-1 text-xs font-medium text-editorial-foreground/75 transition-colors hover:text-editorial-foreground"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Movies Inventory
              </Link>
              <Badge
                className={cn(
                  "px-2.5 py-0.5 font-mono text-[11px]",
                  pubStatus === "PUBLISHED"
                    ? "bg-primary text-primary-foreground"
                    : "bg-editorial-foreground/15 text-editorial-foreground"
                )}
              >
                {isEdit ? pubStatus : "NEW ENTRY"}
              </Badge>
            </div>

            <h1 className={cn(TYPOGRAPHY.h2, "text-editorial-foreground")}>
              {isEdit
                ? `Edit: ${movieMeta?.title ?? values.title}`
                : "Create New Movie"}
            </h1>
            <p className="font-mono text-xs text-editorial-foreground/65">
              {isEdit
                ? `${ROUTES.ADMIN.MOVIE_EDIT(movieId!)} · ${values.runtime || 0} min`
                : `Organized studio workflow · ${ROUTES.ADMIN.MOVIE_NEW}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isEdit && movieId && (
              <Button
                asChild
                variant="outline"
                className="border-editorial-foreground/20 bg-editorial-foreground/10 text-editorial-foreground hover:bg-editorial-foreground/20 hover:text-editorial-foreground"
              >
                <Link href={ROUTES.ADMIN.MOVIE_PREVIEW(movieId)}>
                  <Eye className="mr-1.5 h-4 w-4" />
                  Preview
                </Link>
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => saveMovie(isEdit ? undefined : "DRAFT")}
              className="border-editorial-foreground/20 bg-editorial-foreground/10 text-editorial-foreground hover:bg-editorial-foreground/20 hover:text-editorial-foreground"
            >
              {isEdit ? "Save Changes" : "Save as Draft"}
            </Button>

            <Button
              type="button"
              disabled={isSubmitting}
              onClick={() => saveMovie("PUBLISHED")}
            >
              {isEdit ? "Publish Changes" : "Publish Movie"}
            </Button>
          </div>
        </div>
      </div>

      {/* Tabbed Studio Workspace */}
      <Tabs defaultValue="core" className="w-full space-y-6">
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 p-1">
          <TabsTrigger value="core">1. Basic &amp; Taxonomy</TabsTrigger>
          <TabsTrigger value="credits">
            2. Cast, Releases &amp; Updates
          </TabsTrigger>
          <TabsTrigger value="media">3. Media &amp; Box Office</TabsTrigger>
          <TabsTrigger value="publishing">4. Publishing &amp; SEO</TabsTrigger>
        </TabsList>

        <TabsContent value="core" className="mt-0 space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
          {/* 1. Basic Information */}
          <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className={cn(TYPOGRAPHY.h3, "text-foreground")}>
              1. Basic Information
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="movie-title">Display Title *</Label>
                <Input
                  id="movie-title"
                  value={values.title}
                  onChange={(e) => setField("title", e.target.value)}
                  placeholder="e.g. Past Lives"
                />
                {errors.title && (
                  <p className={cn(TYPOGRAPHY.bodyXs, "text-destructive")}>
                    {errors.title}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="movie-original-title">Original Title</Label>
                <Input
                  id="movie-original-title"
                  value={values.originalTitle}
                  onChange={(e) => setField("originalTitle", e.target.value)}
                  placeholder="Native script title (optional)"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="movie-tagline">Tagline</Label>
                <Input
                  id="movie-tagline"
                  value={values.tagline}
                  onChange={(e) => setField("tagline", e.target.value)}
                  placeholder="Short promotional hook"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="movie-short-desc">Short Description</Label>
                <Input
                  id="movie-short-desc"
                  value={values.shortDescription}
                  onChange={(e) => setField("shortDescription", e.target.value)}
                  placeholder="One-line card summary"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label>Origin Country *</Label>
                <Select
                  value={values.originCountryId}
                  onValueChange={(v) => setField("originCountryId", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select country..." />
                  </SelectTrigger>
                  <SelectContent>
                    {masterData?.countries.map((c) => (
                      <SelectItem key={c._id} value={c._id}>
                        {c.code ? `${c.code} · ${c.name}` : c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.originCountryId && (
                  <p className={cn(TYPOGRAPHY.bodyXs, "text-destructive")}>
                    {errors.originCountryId}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label>Film Industry</Label>
                <Select
                  value={values.filmIndustryId || "NONE"}
                  onValueChange={(v) =>
                    setField("filmIndustryId", v === "NONE" ? "" : v)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select industry..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NONE">None / Independent</SelectItem>
                    {masterData?.filmIndustries.map((ind) => (
                      <SelectItem key={ind._id} value={ind._id}>
                        {ind.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="movie-runtime">Runtime (minutes) *</Label>
                <Input
                  id="movie-runtime"
                  type="number"
                  min={1}
                  max={1440}
                  value={values.runtime}
                  onChange={(e) => setField("runtime", e.target.value)}
                  placeholder="120"
                />
                {errors.runtime && (
                  <p className={cn(TYPOGRAPHY.bodyXs, "text-destructive")}>
                    {errors.runtime}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div className="space-y-1.5">
                <Label>Original Language *</Label>
                <Select
                  value={values.originalLanguage}
                  onValueChange={(v) => setField("originalLanguage", v)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Language" />
                  </SelectTrigger>
                  <SelectContent>
                    {masterData?.languages.map((lang) => {
                      const code = (lang.code || lang.name).toLowerCase();
                      return (
                        <SelectItem key={lang._id} value={code}>
                          {lang.name} ({code})
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>Production Type</Label>
                <Select
                  value={values.productionType}
                  onValueChange={(v) =>
                    setField("productionType", v as ProductionType)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRODUCTION_TYPES.map((pt) => (
                      <SelectItem key={pt.value} value={pt.value}>
                        {pt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="primary-release-date">
                  Primary Release Date
                </Label>
                <Input
                  id="primary-release-date"
                  type="date"
                  value={values.primaryReleaseDate}
                  onChange={(e) =>
                    setField("primaryReleaseDate", e.target.value)
                  }
                  placeholder="Leave blank if TBD"
                />
                <p className={cn(TYPOGRAPHY.bodyXs, "text-muted-foreground")}>
                  Optional — used for catalog sorting. Leave blank for unannounced films.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label>Global Release Status</Label>
                <Select
                  value={values.globalReleaseStatus}
                  onValueChange={(v) =>
                    setField("globalReleaseStatus", v as GlobalReleaseStatus)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GLOBAL_STATUSES.map((st) => (
                      <SelectItem key={st.value} value={st.value}>
                        {st.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <Label>Festival / Event Bucket (Optional)</Label>
                  <button
                    type="button"
                    onClick={() => {
                      setNewBucketStart(values.primaryReleaseDate || "");
                      setNewBucketEnd(values.primaryReleaseDate || "");
                      setNewBucketOpen(true);
                    }}
                    className="cursor-pointer font-mono text-xs font-semibold text-primary hover:underline"
                  >
                    + New Festival Bucket
                  </button>
                </div>
                <Select
                  value={values.festivalBucketId || "NONE"}
                  onValueChange={(v) =>
                    setField("festivalBucketId", v === "NONE" ? "" : v)
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="None (Automatic weekly bucket)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NONE">
                      None (Automatic weekly bucket by date)
                    </SelectItem>
                    {festivalBuckets.map((b) => (
                      <SelectItem key={b._id} value={b._id}>
                        {b.name} (
                        {new Date(b.startDate).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          timeZone: "UTC",
                        })}{" "}
                        –{" "}
                        {new Date(b.endDate).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          timeZone: "UTC",
                        })}
                        )
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className={cn(TYPOGRAPHY.bodyXs, "text-muted-foreground")}>
                  Weekly buckets (This Week / Next Week) are automatic from the
                  release date. Tag a Festival Bucket for special holiday
                  slates.
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-1.5">
              <Label htmlFor="movie-synopsis">Synopsis *</Label>
              <Textarea
                id="movie-synopsis"
                rows={4}
                value={values.synopsis}
                onChange={(e) => setField("synopsis", e.target.value)}
                placeholder="Concise editorial synopsis (minimum 10 characters)..."
              />
              {errors.synopsis && (
                <p className={cn(TYPOGRAPHY.bodyXs, "text-destructive")}>
                  {errors.synopsis}
                </p>
              )}
            </div>
          </section>
            </div>

            <div className="space-y-6 lg:col-span-4">
              <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
                <h2 className={cn(TYPOGRAPHY.h3, "text-foreground")}>
                  Quick Summary
                </h2>
                <p className={cn(TYPOGRAPHY.bodyXs, "mt-1")}>
                  Fill in the core film details, then switch tabs to attach
                  cast, regional releases, trailer links, and box office
                  figures.
                </p>
                <div className="mt-4 space-y-2 rounded-xl border border-border bg-muted/40 p-3.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Slug Preview</span>
                    <span className="font-mono text-foreground">
                      {movieMeta?.slug ?? slugPreview(values.title)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <span className="font-mono font-semibold text-primary">
                      {pubStatus}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Genres</span>
                    <span className="font-mono text-foreground">
                      {values.genreIds.length} selected
                    </span>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="credits" className="mt-0 space-y-6">
          {/* 2. Cast & Crew Credits */}
          <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className={cn(TYPOGRAPHY.h3, "text-foreground")}>
                  2. Cast &amp; Crew Credits ({credits.length})
                </h2>
                <p className={cn(TYPOGRAPHY.bodyXs, "text-muted-foreground")}>
                  Link reusable talent profiles with department, role, and
                  character notes.
                </p>
              </div>
            </div>

            {/* Inline Credit Builder */}
            <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-border bg-muted/30 p-3.5 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <TalentCombobox
                  value={creditPersonId}
                  selectedLabel={creditPersonName}
                  placeholder="Search person..."
                  onSelect={(p) => {
                    setCreditPersonId(p._id);
                    setCreditPersonName(p.name);
                  }}
                />
              </div>

              <div className="sm:col-span-3">
                <Select
                  value={creditDepartment}
                  onValueChange={(v) => {
                    const dept = v as MovieDepartment;
                    setCreditDepartment(dept);
                    setCreditRole(formatEnumLabel(dept));
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPARTMENTS.map((d) => (
                      <SelectItem key={d.value} value={d.value}>
                        {d.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="sm:col-span-3">
                <Input
                  value={creditCharacter}
                  onChange={(e) => setCreditCharacter(e.target.value)}
                  placeholder="Character / Role note"
                />
              </div>

              <div className="flex items-center justify-end sm:col-span-2">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full rounded-full"
                  disabled={!creditPersonId}
                  onClick={handleAddCredit}
                >
                  <Plus className="mr-1 h-4 w-4" />
                  Add
                </Button>
              </div>
            </div>

            {/* Linked Credits List */}
            {credits.length > 0 && (
              <div className="mt-4 divide-y divide-border rounded-xl border border-border">
                {credits.map((credit) => (
                  <div
                    key={credit.localId}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          TYPOGRAPHY.label,
                          "text-foreground"
                        )}
                      >
                        {credit.personName}
                      </span>
                      <Badge variant="secondary" className="rounded-full">
                        {formatEnumLabel(credit.department)}
                      </Badge>
                      {credit.characterName && (
                        <span
                          className={cn(
                            TYPOGRAPHY.bodyXs,
                            "text-muted-foreground"
                          )}
                        >
                          as {credit.characterName}
                        </span>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeCreditRow(credit.localId)}
                      aria-label="Remove credit"
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 3. Multi-Country Releases */}
          <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div>
              <h2 className={cn(TYPOGRAPHY.h3, "text-foreground")}>
                3. Multi-Country Releases ({releases.length})
              </h2>
              <p className={cn(TYPOGRAPHY.bodyXs, "text-muted-foreground")}>
                Independent release dates, formats, certifications, and
                distributors per country.
              </p>
            </div>

            {/* Inline Release Builder */}
            <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-border bg-muted/30 p-3.5 sm:grid-cols-12">
              <div className="sm:col-span-3">
                <Select
                  value={relCountryId || masterData?.countries[0]?._id || ""}
                  onValueChange={(v) => {
                    setRelCountryId(v);
                    const found = masterData?.countries.find(
                      (c) => c._id === v
                    );
                    if (found) {
                      setRelCountryLabel(
                        found.code ? `${found.code} · ${found.name}` : found.name
                      );
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Country" />
                  </SelectTrigger>
                  <SelectContent>
                    {masterData?.countries.map((c) => (
                      <SelectItem key={c._id} value={c._id}>
                        {c.code ? `${c.code} · ${c.name}` : c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="sm:col-span-3">
                <Select
                  value={relType}
                  onValueChange={(v) => {
                    const nextType = v as ReleaseType;
                    setRelType(nextType);
                    setRelStatus(RELEASE_STATUSES_BY_TYPE[nextType][0]);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {RELEASE_TYPES.map((rt) => (
                      <SelectItem key={rt.value} value={rt.value}>
                        {rt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="sm:col-span-3">
                <Select
                  value={relStatus}
                  onValueChange={(v) => setRelStatus(v as MovieReleaseStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {allowedReleaseStatuses.map((st) => (
                      <SelectItem key={st} value={st}>
                        {formatEnumLabel(st)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date Precision */}
              <div className="sm:col-span-3">
                <Select
                  value={relPrecision}
                  onValueChange={(v) => {
                    setRelPrecision(v as typeof relPrecision);
                    if (v === "TBD") { setRelDate(""); setRelWindow(""); }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EXACT">Exact Date</SelectItem>
                    <SelectItem value="MONTH">Month</SelectItem>
                    <SelectItem value="QUARTER">Quarter</SelectItem>
                    <SelectItem value="YEAR">Year</SelectItem>
                    <SelectItem value="TBD">TBD</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Date or window depending on precision */}
              <div className="sm:col-span-3">
                {relPrecision === "EXACT" || relPrecision === "MONTH" ? (
                  <Input
                    type="date"
                    value={relDate}
                    onChange={(e) => setRelDate(e.target.value)}
                    placeholder="Release date"
                  />
                ) : relPrecision === "TBD" ? (
                  <Input disabled placeholder="Date not announced" />
                ) : (
                  <Input
                    value={relWindow}
                    onChange={(e) => setRelWindow(e.target.value)}
                    placeholder={relPrecision === "QUARTER" ? "e.g. Q3 2026" : "e.g. 2026"}
                  />
                )}
              </div>

              <div className="sm:col-span-4">
                <Input
                  value={relCert}
                  onChange={(e) => setRelCert(e.target.value)}
                  placeholder="Cert (e.g. U/A, PG-13)"
                />
              </div>

              <div className="sm:col-span-5">
                <CompanyCombobox
                  value={relDistributorId}
                  selectedLabel={relDistributorName}
                  placeholder="Distributor (optional)..."
                  onSelect={(c) => {
                    setRelDistributorId(c._id);
                    setRelDistributorName(c.name);
                  }}
                />
              </div>

              <div className="sm:col-span-3">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full rounded-full"
                  onClick={handleAddRelease}
                >
                  <Plus className="mr-1 h-4 w-4" />
                  Add Country
                </Button>
              </div>

              {relType === "DIGITAL_STREAMING" && (
                <div className="sm:col-span-12">
                  <Input
                    value={relPlatform}
                    onChange={(e) => setRelPlatform(e.target.value)}
                    placeholder="Streaming platform (e.g. Netflix, Prime Video)"
                  />
                </div>
              )}
            </div>

            {/* Added Releases List */}
            {releases.length > 0 && (
              <div className="mt-4 divide-y divide-border rounded-xl border border-border">
                {releases.map((rel) => (
                  <div
                    key={rel.localId}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={cn(
                          TYPOGRAPHY.label,
                          "text-foreground"
                        )}
                      >
                        {rel.countryLabel}
                      </span>
                      <Badge variant="secondary" className="rounded-full">
                        {formatEnumLabel(rel.releaseType)}
                      </Badge>
                      <Badge variant="outline" className="rounded-full">
                        {formatEnumLabel(rel.releaseStatus)}
                      </Badge>
                      <span
                        className={cn(
                          TYPOGRAPHY.meta,
                          "font-mono text-muted-foreground"
                        )}
                      >
                        {rel.releaseDate}
                        {rel.certification ? ` · Cert ${rel.certification}` : ""}
                        {rel.distributorName ? ` · ${rel.distributorName}` : ""}
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeReleaseRow(rel.localId)}
                      aria-label="Remove release"
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </section>
          {/* 4. Announcements — edit mode only */}
          {isEdit && (
            <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className={cn(TYPOGRAPHY.h3, "flex items-center gap-2 text-foreground")}>
                    <Megaphone className="h-5 w-5 text-primary" />
                    4. Announcements
                    {announcements.length > 0 && (
                      <Badge variant="secondary" className="ml-1 rounded-full font-mono">
                        {announcements.length}
                      </Badge>
                    )}
                  </h2>
                  <p className={cn(TYPOGRAPHY.bodyXs, "mt-0.5 text-muted-foreground")}>
                    News, trailer drops, cast updates, and release changes — visible on the homepage feed and movie page.
                  </p>
                </div>
              </div>

              {/* New announcement builder */}
              <div className="mt-5 space-y-3 rounded-xl border border-border bg-muted/30 p-4">
                <p className={cn(TYPOGRAPHY.label, "text-foreground")}>New Announcement</p>

                {/* Type selector — pill row */}
                <div className="flex flex-wrap gap-1.5">
                  {ANNOUNCEMENT_TYPES.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setAnnType(t.value)}
                      className={cn(
                        "cursor-pointer rounded-full border px-3 py-1 transition-colors",
                        TYPOGRAPHY.badge,
                        annType === t.value
                          ? t.color + " border-transparent"
                          : "border-border bg-background text-muted-foreground hover:border-foreground/30"
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {/* Headline */}
                <div className="space-y-1.5">
                  <Label htmlFor="ann-headline">Headline *</Label>
                  <Input
                    id="ann-headline"
                    value={annHeadline}
                    onChange={(e) => setAnnHeadline(e.target.value)}
                    placeholder={
                      annType === "TRAILER"
                        ? "Official Trailer — out today at 6 PM IST"
                        : annType === "CAST_UPDATE"
                          ? "John Doe joins the cast as the antagonist"
                          : "What is the news?"
                    }
                  />
                </div>

                {/* Body (optional) */}
                <div className="space-y-1.5">
                  <Label htmlFor="ann-body">Details (optional)</Label>
                  <Textarea
                    id="ann-body"
                    rows={2}
                    value={annBody}
                    onChange={(e) => setAnnBody(e.target.value)}
                    placeholder="Additional context shown when users open the card..."
                  />
                </div>

                {/* Image + external link */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="ann-img">Image URL (optional)</Label>
                    <Input
                      id="ann-img"
                      value={annImageUrl}
                      onChange={(e) => setAnnImageUrl(e.target.value)}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="ann-link">External Link (optional)</Label>
                    <Input
                      id="ann-link"
                      value={annExternalLink}
                      onChange={(e) => setAnnExternalLink(e.target.value)}
                      placeholder="YouTube link, article URL..."
                    />
                  </div>
                </div>

                {/* Publish toggle + submit */}
                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setAnnPublish((p) => !p)}
                    className={cn(
                      "flex items-center gap-2 rounded-full border px-3 py-1.5 transition-colors",
                      TYPOGRAPHY.meta,
                      annPublish
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground"
                    )}
                  >
                    <Globe className="h-3.5 w-3.5" />
                    {annPublish ? "Publish immediately" : "Save as draft"}
                  </button>

                  <Button
                    type="button"
                    className="rounded-full"
                    disabled={annSubmitting || !annHeadline.trim()}
                    onClick={handleAddAnnouncement}
                  >
                    {annSubmitting ? (
                      <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                    ) : (
                      <Plus className="mr-1.5 h-4 w-4" />
                    )}
                    Post Announcement
                  </Button>
                </div>
              </div>

              {/* Existing announcements list */}
              {announcementsLoading ? (
                <div className="mt-4 space-y-2">
                  <Skeleton className="h-14 w-full rounded-xl" />
                  <Skeleton className="h-14 w-full rounded-xl" />
                </div>
              ) : announcements.length > 0 ? (
                <div className="mt-4 divide-y divide-border rounded-xl border border-border">
                  {announcements.map((ann) => {
                    const typeMeta = ANNOUNCEMENT_TYPES.find((t) => t.value === ann.type);
                    return (
                      <div
                        key={ann._id}
                        className="flex flex-wrap items-start justify-between gap-3 px-4 py-3"
                      >
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                TYPOGRAPHY.badge,
                                "rounded-full px-2.5 py-0.5",
                                typeMeta?.color ?? "bg-muted text-muted-foreground"
                              )}
                            >
                              {typeMeta?.label ?? ann.type}
                            </span>
                            {ann.isPublished ? (
                              <span className={cn(TYPOGRAPHY.meta, "flex items-center gap-1 text-green-600 dark:text-green-400")}>
                                <CheckCircle2 className="h-3 w-3" />
                                Published
                              </span>
                            ) : (
                              <span className={cn(TYPOGRAPHY.meta, "text-muted-foreground")}>
                                Draft
                              </span>
                            )}
                          </div>
                          <p className={cn(TYPOGRAPHY.label, "text-foreground")}>
                            {ann.headline}
                          </p>
                          {ann.body && (
                            <p className={cn(TYPOGRAPHY.bodyXs, "line-clamp-1 text-muted-foreground")}>
                              {ann.body}
                            </p>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="rounded-full text-xs"
                            onClick={() => handleTogglePublish(ann)}
                          >
                            {ann.isPublished ? "Unpublish" : "Publish"}
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteAnnouncement(ann._id)}
                            aria-label="Delete announcement"
                          >
                            <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className={cn(TYPOGRAPHY.bodyXs, "mt-4 text-center text-muted-foreground")}>
                  No announcements yet. Add the first one above.
                </p>
              )}
            </section>
          )}
        </TabsContent>

        <TabsContent value="media" className="mt-0 space-y-6">
          {/* 5. Media URLs (Video Links) */}
          <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className={cn(TYPOGRAPHY.h3, "text-foreground")}>
              5. Trailer &amp; Teaser Links
            </h2>
            <p className={cn(TYPOGRAPHY.bodyXs, "mt-1")}>
              Optional YouTube or Vimeo links for the public trailer lightbox.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="trailer-url">Trailer URL</Label>
                <Input
                  id="trailer-url"
                  value={values.trailerUrl}
                  onChange={(e) => setField("trailerUrl", e.target.value)}
                  placeholder="https://youtube.com/..."
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="teaser-url">Teaser URL</Label>
                <Input
                  id="teaser-url"
                  value={values.teaserUrl}
                  onChange={(e) => setField("teaserUrl", e.target.value)}
                  placeholder="https://youtube.com/..."
                />
              </div>
            </div>
          </section>

          {/* 6. Budget & Box Office */}
          <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className={cn(TYPOGRAPHY.h3, "text-foreground")}>
              6. Budget &amp; Box Office
            </h2>
            <p className={cn(TYPOGRAPHY.bodyXs, "mt-1")}>
              Enter shorthand like <span className="font-mono">40Cr</span>,{" "}
              <span className="font-mono">30L</span>,{" "}
              <span className="font-mono">3K</span>, or{" "}
              <span className="font-mono">120M</span>. Recovery % is computed
              automatically on public pages.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <Label>Currency</Label>
                <Select
                  value={values.currency || "USD"}
                  onValueChange={(val) => setField("currency", val)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCY_OPTIONS.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="budget">Production Budget</Label>
                <Input
                  id="budget"
                  type="text"
                  value={values.budget}
                  onChange={(e) => setField("budget", e.target.value)}
                  placeholder="e.g. 40Cr, 30L, 3K"
                />
                {values.budget.trim() && (() => {
                  const parsed = parseCompactAmount(values.budget);
                  if (parsed === null) return null;
                  if (Number.isNaN(parsed)) {
                    return (
                      <p className="text-[11px] text-destructive">
                        Use numbers or Cr / L / K / M / B
                      </p>
                    );
                  }
                  return (
                    <p className="font-mono text-[11px] text-primary">
                      = {formatCompactCurrency(parsed, values.currency)} (
                      {parsed.toLocaleString("en-IN")})
                    </p>
                  );
                })()}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gross-collection">
                  Worldwide Gross Collection
                </Label>
                <Input
                  id="gross-collection"
                  type="text"
                  value={values.grossCollection}
                  onChange={(e) => setField("grossCollection", e.target.value)}
                  placeholder="e.g. 120Cr, 50L, 3K"
                />
                {values.grossCollection.trim() && (() => {
                  const parsed = parseCompactAmount(values.grossCollection);
                  if (parsed === null) return null;
                  if (Number.isNaN(parsed)) {
                    return (
                      <p className="text-[11px] text-destructive">
                        Use numbers or Cr / L / K / M / B
                      </p>
                    );
                  }
                  return (
                    <p className="font-mono text-[11px] text-primary">
                      = {formatCompactCurrency(parsed, values.currency)} (
                      {parsed.toLocaleString("en-IN")})
                    </p>
                  );
                })()}
              </div>
              <div className="space-y-1.5">
                <Label>Box Office Verdict</Label>
                <Select
                  value={values.boxOfficeVerdict || "NONE"}
                  onValueChange={(val) =>
                    setField(
                      "boxOfficeVerdict",
                      val === "NONE" ? "" : (val as BoxOfficeVerdict)
                    )
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Not set" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NONE">Not Set</SelectItem>
                    {BOX_OFFICE_VERDICT_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </section>

          {/* 7. Companies & Taxonomy */}
          <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className={cn(TYPOGRAPHY.h3, "text-foreground")}>
              7. Companies &amp; Taxonomy
            </h2>

            <div className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <Label>Production Companies</Label>
                <CompanyCombobox
                  placeholder="Select or link studio..."
                  onSelect={(c) =>
                    addProductionCompany({ _id: c._id, name: c.name })
                  }
                />
                {values.productionCompanies.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {values.productionCompanies.map((c) => (
                      <Badge
                        key={c._id}
                        variant="secondary"
                        className="gap-1 rounded-full pr-1.5"
                      >
                        {c.name}
                        <button
                          type="button"
                          onClick={() => removeProductionCompany(c._id)}
                          className="cursor-pointer rounded-full p-0.5 hover:bg-muted"
                          aria-label={`Remove ${c.name}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Genres *</Label>
                <div className="flex flex-wrap gap-1.5">
                  {masterData?.genres.map((g) => {
                    const selected = values.genreIds.includes(g._id);
                    return (
                      <button
                        key={g._id}
                        type="button"
                        onClick={() => toggleGenre(g._id)}
                        className={cn(
                          "cursor-pointer rounded-full border px-3 py-1 transition-colors",
                          TYPOGRAPHY.badge,
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-secondary text-secondary-foreground hover:border-foreground/30"
                        )}
                      >
                        {g.name}
                      </button>
                    );
                  })}
                </div>
                {errors.genreIds && (
                  <p className={cn(TYPOGRAPHY.bodyXs, "text-destructive")}>
                    {errors.genreIds}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Available Languages</Label>
                <div className="flex flex-wrap gap-1.5">
                  {masterData?.languages.map((lang) => {
                    const code = (lang.code || lang.name).toLowerCase();
                    const selected = values.availableLanguages.includes(code);
                    return (
                      <button
                        key={lang._id}
                        type="button"
                        onClick={() => toggleLanguage(code)}
                        className={cn(
                          "cursor-pointer rounded-full border px-2.5 py-1 transition-colors",
                          TYPOGRAPHY.badge,
                          selected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-secondary text-secondary-foreground hover:border-foreground/30"
                        )}
                      >
                        {lang.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 8. Publishing & SEO */}
        </TabsContent>

        <TabsContent value="publishing" className="mt-0 space-y-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <section className="rounded-2xl border border-border bg-card p-6 shadow-sm lg:col-span-8">
              <h2 className={cn(TYPOGRAPHY.h3, "text-foreground")}>
                8. Publishing &amp; SEO
              </h2>

              <div className="mt-4 space-y-4">
                <div className="space-y-1.5">
                  <Label>URL Slug</Label>
                  <div
                    className={cn(
                      TYPOGRAPHY.meta,
                      "rounded-lg border border-border bg-muted/50 px-3 py-2 font-mono text-foreground"
                    )}
                  >
                    {movieMeta?.slug ?? slugPreview(values.title)}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="seo-title">SEO Title</Label>
                  <Input
                    id="seo-title"
                    value={values.seoTitle}
                    onChange={(e) => setField("seoTitle", e.target.value)}
                    placeholder="Optional search engine title"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="seo-desc">SEO Description</Label>
                  <Textarea
                    id="seo-desc"
                    rows={3}
                    value={values.seoDescription}
                    onChange={(e) => setField("seoDescription", e.target.value)}
                    placeholder="Optional meta description"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className={TYPOGRAPHY.meta}>Publication Status</span>
                  <Badge variant="secondary" className="font-mono">
                    {pubStatus}
                  </Badge>
                </div>
              </div>
            </section>

            {/* Danger Zone (Edit Mode) */}
            {isEdit && (
              <section className="rounded-2xl border border-destructive/40 bg-destructive/5 p-6 shadow-sm lg:col-span-4">
                <h2 className={cn(TYPOGRAPHY.h3, "text-destructive")}>
                  Danger Zone
                </h2>
                <p className={cn(TYPOGRAPHY.bodyXs, "mt-1.5")}>
                  {pubStatus === "ARCHIVED"
                    ? "Restoring moves this title back to Draft so you can review and publish it."
                    : "Archiving removes this title from public discovery while preserving ratings and audit history."}
                </p>
                <div className="mt-4">
                  {pubStatus === "ARCHIVED" ? (
                    <Button
                      type="button"
                      variant="secondary"
                      className="w-full"
                      disabled={isSubmitting}
                      onClick={() => changePublicationStatus("DRAFT")}
                    >
                      Restore to Draft
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="destructive"
                      className="w-full"
                      disabled={isSubmitting}
                      onClick={() => setArchiveDialogOpen(true)}
                    >
                      Archive Movie
                    </Button>
                  )}
                </div>
              </section>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* New Festival Bucket Dialog */}
      <Dialog open={newBucketOpen} onOpenChange={setNewBucketOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Festival / Event Bucket</DialogTitle>
            <DialogDescription>
              Group upcoming releases under a festive slate (e.g., Sankranthi
              2027, Christmas Specials).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateBucket}>
            <DialogBody className="space-y-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="fb-name">Festival / Event Name *</Label>
                <Input
                  id="fb-name"
                  value={newBucketName}
                  onChange={(e) => setNewBucketName(e.target.value)}
                  placeholder="e.g. Sankranthi 2027"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="fb-tagline">Teaser Tagline</Label>
                <Input
                  id="fb-tagline"
                  value={newBucketTagline}
                  onChange={(e) => setNewBucketTagline(e.target.value)}
                  placeholder="e.g. Massive Pan-India Festive Clashes"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="fb-start">Start Date *</Label>
                  <Input
                    id="fb-start"
                    type="date"
                    value={newBucketStart}
                    onChange={(e) => setNewBucketStart(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="fb-end">End Date *</Label>
                  <Input
                    id="fb-end"
                    type="date"
                    value={newBucketEnd}
                    onChange={(e) => setNewBucketEnd(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Accent Theme</Label>
                <Select
                  value={newBucketColor}
                  onValueChange={(v) =>
                    setNewBucketColor(v as BucketAccentColor)
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AMBER">Amber Gold</SelectItem>
                    <SelectItem value="EMERALD">Emerald</SelectItem>
                    <SelectItem value="SKY">Sky Blue</SelectItem>
                    <SelectItem value="VIOLET">Royal Violet</SelectItem>
                    <SelectItem value="ROSE">Crimson Rose</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </DialogBody>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setNewBucketOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={creatingBucket}>
                {creatingBucket ? "Creating..." : "Create Bucket"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Archive Confirmation Dialog */}
      <Dialog open={archiveDialogOpen} onOpenChange={setArchiveDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Archive Movie
            </DialogTitle>
            <DialogDescription>
              This will hide &ldquo;{movieMeta?.title ?? values.title}&rdquo; from
              public discovery while keeping all ratings, reviews, and audit logs.
            </DialogDescription>
          </DialogHeader>
          <DialogBody>
            <p className={cn(TYPOGRAPHY.bodySm, "text-muted-foreground")}>
              You can restore archived titles back to Draft at any time from the
              Movies Inventory.
            </p>
          </DialogBody>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setArchiveDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isSubmitting}
              onClick={async () => {
                await changePublicationStatus("ARCHIVED");
                setArchiveDialogOpen(false);
              }}
            >
              Confirm Archive
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
