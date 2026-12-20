"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ExternalLink, Film, Link2, Loader2, Plus } from "lucide-react";
import { ROUTES } from "@/config/routes";
import {
  personDetailsClient,
  type AdminPersonFilmographyCredit,
} from "@/services/client/person-details.client";
import { movieClient, type MovieRecord } from "@/services/client/movie.client";
import {
  masterDataClient,
  type AllMasterDataPayload,
} from "@/services/client/master-data.client";
import type { PersonRecord } from "@/services/client/person.client";
import {
  BOX_OFFICE_VERDICT_OPTIONS,
  getVerdictStyle,
} from "@/lib/box-office-verdict";
import {
  CURRENCY_OPTIONS,
  formatCompactCurrency,
  parseCompactAmount,
} from "@/lib/currency-input";
import { HttpClientError } from "@/lib/http/client";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { BoxOfficeVerdict, MovieDepartment } from "@/types";

const DEPARTMENT_OPTIONS: { value: MovieDepartment; label: string }[] = [
  { value: "DIRECTING", label: "Directing" },
  { value: "ACTING", label: "Acting" },
  { value: "MUSIC", label: "Music" },
  { value: "WRITING", label: "Writing" },
  { value: "PRODUCTION", label: "Production" },
  { value: "CAMERA", label: "Camera" },
  { value: "EDITING", label: "Editing" },
  { value: "CREW", label: "Crew" },
];

function defaultDepartmentForPerson(person: PersonRecord | null): MovieDepartment {
  const prof = person?.professions?.[0];
  if (prof === "DIRECTOR") return "DIRECTING";
  if (prof === "ACTOR" || prof === "ACTRESS") return "ACTING";
  if (prof === "MUSIC_DIRECTOR") return "MUSIC";
  if (prof === "WRITER") return "WRITING";
  if (prof === "PRODUCER") return "PRODUCTION";
  return "DIRECTING";
}

function defaultRoleForDepartment(dept: MovieDepartment): string {
  switch (dept) {
    case "DIRECTING":
      return "Director";
    case "ACTING":
      return "Lead Actor";
    case "MUSIC":
      return "Music Director";
    case "WRITING":
      return "Writer";
    case "PRODUCTION":
      return "Producer";
    default:
      return dept.charAt(0) + dept.slice(1).toLowerCase();
  }
}

interface PersonFilmographyDialogProps {
  person: PersonRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
}

export function PersonFilmographyDialog({
  person,
  open,
  onOpenChange,
  onSaved,
}: PersonFilmographyDialogProps) {
  const [credits, setCredits] = useState<AdminPersonFilmographyCredit[]>([]);
  const [taxonomy, setTaxonomy] = useState<AllMasterDataPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Quick-Create state
  const [title, setTitle] = useState("");
  const [releaseDate, setReleaseDate] = useState("");
  const [countryId, setCountryId] = useState("");
  const [industryId, setIndustryId] = useState("");
  const [genreId, setGenreId] = useState("");
  const [department, setDepartment] = useState<MovieDepartment>("DIRECTING");
  const [role, setRole] = useState("Director");
  const [currency, setCurrency] = useState("INR");
  const [budget, setBudget] = useState("");
  const [gross, setGross] = useState("");
  const [verdict, setVerdict] = useState<BoxOfficeVerdict | "">("");

  // Link-Existing state
  const [movieSearch, setMovieSearch] = useState("");
  const [movieOptions, setMovieOptions] = useState<MovieRecord[]>([]);
  const [selectedMovieId, setSelectedMovieId] = useState("");
  const [updatingMovieId, setUpdatingMovieId] = useState<string | null>(null);

  async function handleInlineVerdictChange(
    movieId: string,
    movieTitle: string,
    nextVal: string
  ) {
    setUpdatingMovieId(movieId);
    try {
      const verdictValue =
        nextVal === "NONE" ? null : (nextVal as BoxOfficeVerdict);
      await movieClient.update(movieId, { boxOfficeVerdict: verdictValue });
      toast.success(`Verdict updated for "${movieTitle}"`);
      await loadFilmography();
      onSaved?.();
    } catch {
      toast.error("Failed to update verdict");
    } finally {
      setUpdatingMovieId(null);
    }
  }

  const loadFilmography = useCallback(async () => {
    if (!person) return;
    setLoading(true);
    try {
      const [filmRes, masterRes] = await Promise.all([
        personDetailsClient.getAdminFilmography(person._id),
        taxonomy ? Promise.resolve(taxonomy) : masterDataClient.getAll(false),
      ]);
      setCredits(filmRes.credits);
      if (!taxonomy) {
        setTaxonomy(masterRes);
        const personCountry =
          typeof person.countryId === "object" && person.countryId
            ? person.countryId._id
            : person.countryId;
        setCountryId(personCountry || masterRes.countries[0]?._id || "");
        if (masterRes.genres[0]?._id && !genreId) {
          setGenreId(masterRes.genres[0]._id);
        }
      }
    } catch {
      toast.error("Failed to load filmography");
    } finally {
      setLoading(false);
    }
  }, [person, taxonomy, genreId]);

  useEffect(() => {
    if (open && person) {
      const dept = defaultDepartmentForPerson(person);
      setDepartment(dept);
      setRole(defaultRoleForDepartment(dept));
      const personCountry =
        typeof person.countryId === "object" && person.countryId
          ? person.countryId._id
          : person.countryId;
      if (personCountry) setCountryId(personCountry);
      loadFilmography();
    }
  }, [open, person, loadFilmography]);

  useEffect(() => {
    if (!open) return;
    const cancelled = { current: false };
    const timer = setTimeout(async () => {
      try {
        const res = await movieClient.listPaged({
          search: movieSearch,
          limit: 15,
          page: 1,
        });
        if (!cancelled.current) {
          setMovieOptions(res.items);
          if (!selectedMovieId && res.items[0]) {
            setSelectedMovieId(res.items[0]._id);
          }
        }
      } catch {
        // ignore search errors
      }
    }, 200);
    return () => {
      cancelled.current = true;
      clearTimeout(timer);
    };
  }, [open, movieSearch, selectedMovieId]);

  async function handleQuickCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!person) return;
    if (!title.trim()) {
      toast.error("Movie title is required");
      return;
    }
    const parsedBudget = parseCompactAmount(budget);
    const parsedGross = parseCompactAmount(gross);
    if (
      (parsedBudget !== null && Number.isNaN(parsedBudget)) ||
      (parsedGross !== null && Number.isNaN(parsedGross))
    ) {
      toast.error("Use valid amounts like 40Cr, 30L, or 3K");
      return;
    }

    setSaving(true);
    try {
      await personDetailsClient.addFilmographyEntry(person._id, {
        mode: "QUICK_CREATE",
        title: title.trim(),
        primaryReleaseDate: releaseDate || null,
        originCountryId: countryId,
        filmIndustryId: industryId || null,
        genreIds: genreId ? [genreId] : [],
        department,
        role: role.trim() || defaultRoleForDepartment(department),
        isLead: department === "ACTING" || department === "DIRECTING",
        currency,
        budget: parsedBudget,
        grossCollection: parsedGross,
        boxOfficeVerdict: verdict || null,
      });
      toast.success(`Added "${title.trim()}" to ${person.name}'s filmography`);
      setTitle("");
      setReleaseDate("");
      setBudget("");
      setGross("");
      setVerdict("");
      await loadFilmography();
      onSaved?.();
    } catch (err) {
      toast.error(
        err instanceof HttpClientError ? err.message : "Failed to add movie"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleLinkExisting(e: React.FormEvent) {
    e.preventDefault();
    if (!person || !selectedMovieId) return;
    setSaving(true);
    try {
      await personDetailsClient.addFilmographyEntry(person._id, {
        mode: "LINK_EXISTING",
        movieId: selectedMovieId,
        department,
        role: role.trim() || defaultRoleForDepartment(department),
        isLead: department === "ACTING" || department === "DIRECTING",
      });
      toast.success(`Linked movie to ${person.name}`);
      await loadFilmography();
      onSaved?.();
    } catch (err) {
      toast.error(
        err instanceof HttpClientError ? err.message : "Failed to link movie"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>
            Filmography Manager — {person?.name ?? "Talent"}
          </DialogTitle>
          <DialogDescription>
            Quick-add historical movies or link existing catalog titles to build{" "}
            {person?.name}&apos;s complete career track record.
          </DialogDescription>
        </DialogHeader>

        <DialogBody className="space-y-5">
          <Tabs defaultValue="quick" className="w-full">
            <TabsList className="w-full justify-start">
              <TabsTrigger value="quick" className="gap-1.5">
                <Plus className="h-3.5 w-3.5" />
                Quick-Add Movie
              </TabsTrigger>
              <TabsTrigger value="link" className="gap-1.5">
                <Link2 className="h-3.5 w-3.5" />
                Link Existing Movie
              </TabsTrigger>
            </TabsList>

            <TabsContent value="quick" className="mt-4">
              <form
                onSubmit={handleQuickCreate}
                className="space-y-3.5 rounded-xl border border-border bg-muted/30 p-4"
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="fg-title">Movie Title *</Label>
                    <Input
                      id="fg-title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Baahubali: The Beginning"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="fg-date">Release Date</Label>
                    <Input
                      id="fg-date"
                      type="date"
                      value={releaseDate}
                      onChange={(e) => setReleaseDate(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label>Country *</Label>
                    <Select value={countryId} onValueChange={setCountryId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Country" />
                      </SelectTrigger>
                      <SelectContent>
                        {(taxonomy?.countries ?? []).map((c) => (
                          <SelectItem key={c._id} value={c._id}>
                            {c.name} ({c.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Industry</Label>
                    <Select
                      value={industryId || "NONE"}
                      onValueChange={(v) =>
                        setIndustryId(v === "NONE" ? "" : v)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Industry" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NONE">None</SelectItem>
                        {(taxonomy?.filmIndustries ?? []).map((ind) => (
                          <SelectItem key={ind._id} value={ind._id}>
                            {ind.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Primary Genre *</Label>
                    <Select value={genreId} onValueChange={setGenreId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Genre" />
                      </SelectTrigger>
                      <SelectContent>
                        {(taxonomy?.genres ?? []).map((g) => (
                          <SelectItem key={g._id} value={g._id}>
                            {g.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Department</Label>
                    <Select
                      value={department}
                      onValueChange={(v) => {
                        const d = v as MovieDepartment;
                        setDepartment(d);
                        setRole(defaultRoleForDepartment(d));
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DEPARTMENT_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="fg-role">Role Title</Label>
                    <Input
                      id="fg-role"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="Director / Lead Actor"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="space-y-1.5">
                    <Label>Currency</Label>
                    <Select value={currency} onValueChange={setCurrency}>
                      <SelectTrigger>
                        <SelectValue />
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
                    <Label htmlFor="fg-budget">Budget</Label>
                    <Input
                      id="fg-budget"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      placeholder="e.g. 40Cr"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="fg-gross">Gross</Label>
                    <Input
                      id="fg-gross"
                      value={gross}
                      onChange={(e) => setGross(e.target.value)}
                      placeholder="e.g. 180Cr"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Verdict</Label>
                    <Select
                      value={verdict || "NONE"}
                      onValueChange={(v) =>
                        setVerdict(
                          v === "NONE" ? "" : (v as BoxOfficeVerdict)
                        )
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Verdict" />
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

                <div className="flex justify-end pt-1">
                  <Button type="submit" disabled={saving}>
                    {saving ? "Adding..." : "Create & Link Movie"}
                  </Button>
                </div>
              </form>
            </TabsContent>

            <TabsContent value="link" className="mt-4">
              <form
                onSubmit={handleLinkExisting}
                className="space-y-3.5 rounded-xl border border-border bg-muted/30 p-4"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="fg-search">Search Existing Movies</Label>
                  <Input
                    id="fg-search"
                    value={movieSearch}
                    onChange={(e) => setMovieSearch(e.target.value)}
                    placeholder="Type movie title..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Select Movie</Label>
                  <Select
                    value={selectedMovieId}
                    onValueChange={setSelectedMovieId}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose movie" />
                    </SelectTrigger>
                    <SelectContent>
                      {movieOptions.map((m) => (
                        <SelectItem key={m._id} value={m._id}>
                          {m.title} (
                          {m.primaryReleaseDate
                            ? new Date(m.primaryReleaseDate).getUTCFullYear()
                            : "TBA"}
                          )
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end">
                  <Button
                    type="submit"
                    disabled={saving || !selectedMovieId}
                  >
                    {saving ? "Linking..." : "Link Movie"}
                  </Button>
                </div>
              </form>
            </TabsContent>
          </Tabs>

          {/* Existing Linked Filmography */}
          <div className="space-y-2.5">
            <h3 className="font-display text-sm font-bold text-foreground">
              Linked Filmography ({credits.length})
            </h3>
            {loading ? (
              <div className="flex items-center justify-center py-6 text-xs text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading filmography...
              </div>
            ) : credits.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
                <Film className="h-5 w-5 opacity-50" />
                No movies linked to {person?.name} yet.
              </div>
            ) : (
              <div className="divide-y divide-border rounded-xl border border-border">
                {credits.map((c) => {
                  const m = c.movieId;
                  const year = m.primaryReleaseDate
                    ? new Date(m.primaryReleaseDate).getUTCFullYear()
                    : "TBA";
                  const vStyle = getVerdictStyle(m.boxOfficeVerdict);
                  const grossText = formatCompactCurrency(
                    m.grossCollection,
                    m.currency
                  );

                  return (
                    <div
                      key={c._id}
                      className="flex items-center justify-between gap-3 p-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-foreground">
                          {m.title}
                        </p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {year} · {c.role}
                          {grossText ? ` · Gross ${grossText}` : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Select
                          value={m.boxOfficeVerdict || "NONE"}
                          disabled={updatingMovieId === m._id}
                          onValueChange={(val) =>
                            handleInlineVerdictChange(m._id, m.title, val)
                          }
                        >
                          <SelectTrigger
                            className={cn(
                              "h-7 w-32 text-[11px] font-semibold",
                              vStyle?.badgeClass
                            )}
                          >
                            <SelectValue placeholder="Verdict" />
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

                        <Link
                          href={ROUTES.ADMIN.MOVIE_EDIT(m._id)}
                          title="Edit full movie details"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
