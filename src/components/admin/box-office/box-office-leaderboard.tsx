"use client";

import { useState, useEffect, useCallback } from "react";
import { Pencil, Plus, RefreshCw, TrendingUp } from "lucide-react";
import { catalogClient } from "@/services/client/catalog.client";
import { movieClient, type MovieRecord } from "@/services/client/movie.client";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import {
  BOX_OFFICE_VERDICT_OPTIONS,
  getVerdictStyle,
} from "@/lib/box-office-verdict";
import {
  CURRENCY_OPTIONS,
  formatCompactCurrency,
  formatCompactInput,
  parseCompactAmount,
} from "@/lib/currency-input";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/toaster";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import type { BoxOfficeVerdict } from "@/types";

type LeaderboardScope = "CURRENT_YEAR" | "ALL_TIME";

export function BoxOfficeLeaderboard() {
  const [scope, setScope] = useState<LeaderboardScope>("CURRENT_YEAR");
  const [movies, setMovies] = useState<MovieRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add / Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [movieSearch, setMovieSearch] = useState("");
  const [movieOptions, setMovieOptions] = useState<MovieRecord[]>([]);
  const [selectedMovieId, setSelectedMovieId] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [budget, setBudget] = useState("");
  const [gross, setGross] = useState("");
  const [verdict, setVerdict] = useState<BoxOfficeVerdict | "">("");
  const [saving, setSaving] = useState(false);
  const [editingTitle, setEditingTitle] = useState<string | null>(null);

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await catalogClient.query({
        sort: "collection",
        limit: 25,
        year:
          scope === "CURRENT_YEAR" ? new Date().getUTCFullYear() : undefined,
      });
      setMovies(res.items);
    } catch {
      setError("Failed to load box office leaderboard");
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  useEffect(() => {
    if (!modalOpen || editingTitle) return;
    const cancelled = { current: false };
    const timer = setTimeout(async () => {
      try {
        const res = await movieClient.listPaged({
          search: movieSearch,
          limit: 20,
          page: 1,
        });
        if (!cancelled.current) {
          setMovieOptions(res.items);
          if (!selectedMovieId && res.items[0]) {
            setSelectedMovieId(res.items[0]._id);
          }
        }
      } catch {
        // ignore
      }
    }, 200);
    return () => {
      cancelled.current = true;
      clearTimeout(timer);
    };
  }, [modalOpen, editingTitle, movieSearch, selectedMovieId]);

  function openAddModal() {
    setEditingTitle(null);
    setSelectedMovieId("");
    setMovieSearch("");
    setCurrency("INR");
    setBudget("");
    setGross("");
    setVerdict("");
    setModalOpen(true);
  }

  function openEditModal(movie: MovieRecord) {
    setEditingTitle(movie.title);
    setSelectedMovieId(movie._id);
    setCurrency(movie.currency || "INR");
    setBudget(formatCompactInput(movie.budget, movie.currency));
    setGross(formatCompactInput(movie.grossCollection, movie.currency));
    setVerdict(movie.boxOfficeVerdict ?? "");
    setModalOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedMovieId) {
      toast.error("Please select a movie");
      return;
    }
    const parsedBudget = parseCompactAmount(budget);
    const parsedGross = parseCompactAmount(gross);
    if (
      (parsedBudget !== null && Number.isNaN(parsedBudget)) ||
      (parsedGross !== null && Number.isNaN(parsedGross))
    ) {
      toast.error("Use valid amounts like 40Cr, 30L, 3K, or 120M");
      return;
    }

    setSaving(true);
    try {
      await movieClient.update(selectedMovieId, {
        currency: currency.trim().toUpperCase() || "INR",
        budget: parsedBudget,
        grossCollection: parsedGross,
        boxOfficeVerdict: verdict || null,
      });
      toast.success("Box office collection updated");
      setModalOpen(false);
      await loadLeaderboard();
    } catch {
      toast.error("Failed to save box office figures");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className={TYPOGRAPHY.h2}>Top Collections &amp; Box Office</h1>
          <p className={TYPOGRAPHY.bodySm}>
            Manage highest-grossing films for this year and all-time overall ·{" "}
            <span className={TYPOGRAPHY.code}>{ROUTES.ADMIN.BOX_OFFICE}</span>
          </p>
        </div>

        <Button
          onClick={openAddModal}
          className="rounded-full px-5 w-full sm:w-auto"
        >
          <Plus className="mr-1.5 h-4 w-4" />
          Add / Update Collection
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={scope}
          onValueChange={(v) => setScope(v as LeaderboardScope)}
          className="w-auto"
        >
          <TabsList>
            <TabsTrigger value="CURRENT_YEAR">
              This Year ({new Date().getUTCFullYear()})
            </TabsTrigger>
            <TabsTrigger value="ALL_TIME">Overall (All-Time)</TabsTrigger>
          </TabsList>
        </Tabs>

        <span className="font-mono text-xs text-muted-foreground">
          {movies.length} ranked {movies.length === 1 ? "title" : "titles"}
        </span>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription className="flex items-center justify-between gap-4">
            <span>{error}</span>
            <Button variant="outline" size="sm" onClick={loadLeaderboard}>
              <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <Card className="overflow-hidden border-border bg-card shadow-sm">
        {loading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-14 rounded-xl" />
            ))}
          </div>
        ) : movies.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center text-muted-foreground">
            <TrendingUp className="h-8 w-8 opacity-50" />
            <p className={TYPOGRAPHY.bodySm}>
              No movies with gross collections found for this scope yet. Click
              &quot;Add / Update Collection&quot; to add one.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {movies.map((m, idx) => {
              const year = m.primaryReleaseDate
                ? new Date(m.primaryReleaseDate).getUTCFullYear()
                : "TBA";
              const industry =
                m.filmIndustryId && typeof m.filmIndustryId === "object"
                  ? m.filmIndustryId.name
                  : null;
              const grossText = formatCompactCurrency(
                m.grossCollection,
                m.currency
              );
              const budgetText = formatCompactCurrency(m.budget, m.currency);
              const recoveryPct =
                m.budget && m.budget > 0 && m.grossCollection != null
                  ? Math.round((m.grossCollection / m.budget) * 100)
                  : null;
              const vStyle = getVerdictStyle(m.boxOfficeVerdict);

              return (
                <div
                  key={m._id}
                  className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <Badge className="h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary font-mono text-xs font-bold text-primary-foreground">
                      #{idx + 1}
                    </Badge>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-display text-base font-bold text-foreground">
                          {m.title}
                        </p>
                        {vStyle && (
                          <Badge
                            variant="outline"
                            className={cn(
                              "rounded-full px-2 py-0 text-[10px]",
                              vStyle.badgeClass
                            )}
                          >
                            {vStyle.label}
                          </Badge>
                        )}
                      </div>
                      <p className="font-mono text-xs text-muted-foreground">
                        {[year, industry, budgetText ? `Budget ${budgetText}` : null]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="text-right">
                      <p className="font-mono text-sm font-extrabold text-primary">
                        {grossText ?? "—"}
                      </p>
                      {recoveryPct !== null && (
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {recoveryPct}% recovered
                        </p>
                      )}
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditModal(m)}
                      className="rounded-full"
                    >
                      <Pencil className="mr-1 h-3.5 w-3.5" />
                      Edit
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingTitle ? `Edit: ${editingTitle}` : "Add / Update Collection"}
            </DialogTitle>
            <DialogDescription>
              Enter budget, worldwide gross (e.g. 40Cr, 30L, 3K), and verdict.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave}>
            <DialogBody className="space-y-4">
              {!editingTitle && (
                <>
                  <div className="space-y-1.5">
                    <Label htmlFor="bo-search">Search Movie</Label>
                    <Input
                      id="bo-search"
                      value={movieSearch}
                      onChange={(e) => setMovieSearch(e.target.value)}
                      placeholder="Type movie title..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Select Movie *</Label>
                    <Select
                      value={selectedMovieId}
                      onValueChange={(id) => {
                        setSelectedMovieId(id);
                        const found = movieOptions.find((m) => m._id === id);
                        if (found) {
                          setCurrency(found.currency || "INR");
                          setBudget(
                            formatCompactInput(found.budget, found.currency)
                          );
                          setGross(
                            formatCompactInput(
                              found.grossCollection,
                              found.currency
                            )
                          );
                          setVerdict(found.boxOfficeVerdict ?? "");
                        }
                      }}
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
                </>
              )}

              <div className="grid grid-cols-3 gap-3">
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
                  <Label htmlFor="lb-budget">Budget</Label>
                  <Input
                    id="lb-budget"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="e.g. 40Cr"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="lb-gross">Gross *</Label>
                  <Input
                    id="lb-gross"
                    value={gross}
                    onChange={(e) => setGross(e.target.value)}
                    placeholder="e.g. 180Cr"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Box Office Verdict</Label>
                <Select
                  value={verdict || "NONE"}
                  onValueChange={(v) =>
                    setVerdict(v === "NONE" ? "" : (v as BoxOfficeVerdict))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select verdict" />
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
            </DialogBody>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Collection"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
