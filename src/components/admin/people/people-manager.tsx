"use client";

import * as React from "react";
import { UserPlus, Search, AlertCircle, Users, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogBody,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { usePeople, type PeopleRoleFilter } from "@/hooks/usePeople";
import type { PersonRecord } from "@/services/client/person.client";
import { PersonFilmographyDialog } from "@/components/admin/people/person-filmography-dialog";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { HttpClientError } from "@/lib/http/client";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";
import type { PersonProfession } from "@/types";

const PROFESSION_OPTIONS: { value: PersonProfession; label: string }[] = [
  { value: "ACTOR", label: "Actor" },
  { value: "ACTRESS", label: "Actress" },
  { value: "DIRECTOR", label: "Director" },
  { value: "PRODUCER", label: "Producer" },
  { value: "WRITER", label: "Writer" },
  { value: "MUSIC_DIRECTOR", label: "Music Director" },
  { value: "CINEMATOGRAPHER", label: "Cinematographer" },
  { value: "EDITOR", label: "Editor" },
  { value: "CREW", label: "Crew" },
];

const PROFESSION_LABELS: Record<PersonProfession, string> = {
  ACTOR: "Actor",
  ACTRESS: "Actress",
  DIRECTOR: "Director",
  PRODUCER: "Producer",
  WRITER: "Writer",
  MUSIC_DIRECTOR: "Music Director",
  CINEMATOGRAPHER: "Cinematographer",
  EDITOR: "Editor",
  CREW: "Crew",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return (parts[0]?.[0] ?? "P").toUpperCase();
  return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

export function PeopleManager() {
  const {
    filteredPeople,
    pagination,
    setPage,
    counts,
    countries,
    loading,
    listError,
    search,
    setSearch,
    roleFilter,
    setRoleFilter,
    editingId,
    values,
    errors,
    apiError,
    isSubmitting,
    setField,
    toggleProfession,
    startEdit,
    resetForm,
    handleSubmit,
    deletePerson,
  } = usePeople();

  const [formOpen, setFormOpen] = React.useState(false);
  const [filmographyTarget, setFilmographyTarget] =
    React.useState<PersonRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<PersonRecord | null>(
    null
  );
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const roleTabs: { key: PeopleRoleFilter; label: string }[] = [
    { key: "ALL", label: `All (${counts.ALL})` },
    { key: "ACTORS", label: `Actors (${counts.ACTORS})` },
    { key: "DIRECTORS", label: `Directors (${counts.DIRECTORS})` },
    { key: "CREW", label: `Crew (${counts.CREW})` },
  ];

  async function onFormSubmit(e: React.FormEvent) {
    const saved = await handleSubmit(e);
    if (saved) {
      setFormOpen(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deletePerson(deleteTarget);
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(
        err instanceof HttpClientError
          ? err.message
          : "Cannot delete this person because they have linked credits."
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className={TYPOGRAPHY.h2}>People &amp; Talent Directory</h1>
          <p className={TYPOGRAPHY.bodySm}>
            Reusable cast &amp; crew profiles with duplicate prevention ·{" "}
            {ROUTES.ADMIN.PEOPLE}
          </p>
        </div>

        <Button
          onClick={() => {
            resetForm();
            setFormOpen(true);
          }}
          className="rounded-full px-5 w-full sm:w-auto"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Add Person
        </Button>
      </div>

      {listError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{listError}</AlertDescription>
        </Alert>
      )}

      {/* Full-Width Directory Table */}
      <Card className="w-full overflow-hidden rounded-xl border-border bg-card shadow-sm">
        <div className="border-b border-border p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {roleTabs.map((tab) => {
              const isActive = roleFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setRoleFilter(tab.key)}
                  className={cn(
                    "rounded-full px-3.5 py-1 text-xs font-medium transition-colors",
                    isActive
                      ? "bg-editorial text-editorial-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search talent..."
              aria-label="Search talent"
              className="h-9 rounded-full pl-8 text-xs"
            />
          </div>
        </div>

        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Country</TableHead>
              <TableHead>Primary Roles</TableHead>
              <TableHead>Credits</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <TableRow key={idx}>
                  <TableCell>
                    <Skeleton className="h-4 w-36" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-28" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="ml-auto h-7 w-28 rounded-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : filteredPeople.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-44 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                    <Users className="h-6 w-6 opacity-50" />
                    <p className={TYPOGRAPHY.bodySm}>
                      No talent profiles found. Click &quot;Add Person&quot; to
                      create one.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredPeople.map((person) => {
                const countryName =
                  typeof person.countryId === "object" && person.countryId
                    ? `${person.countryId.name} (${person.countryId.code})`
                    : "—";
                const countryCode =
                  typeof person.countryId === "object" && person.countryId
                    ? person.countryId.code
                    : "—";
                const shortId = person._id.slice(-4).toUpperCase();
                const roleText = person.professions
                  .map((p) => PROFESSION_LABELS[p] ?? p)
                  .join(", ");

                return (
                  <TableRow key={person._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-primary/25 bg-primary/15 text-xs font-bold text-primary">
                          {getInitials(person.name)}
                        </span>
                        <div>
                          <div className="inline-block rounded bg-primary/10 px-2 py-0.5 font-semibold text-foreground">
                            {person.name}
                          </div>
                          <div className="mt-0.5 font-mono text-xs text-muted-foreground">
                            {countryCode} · #PER-{shortId}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {countryName}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {roleText}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground tabular-nums">
                      {person.creditCount ?? 0} titles
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setFilmographyTarget(person)}
                          className="h-7 rounded-full px-3 text-xs"
                        >
                          Filmography
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            startEdit(person);
                            setFormOpen(true);
                          }}
                          className="h-7 rounded-full px-3 text-xs"
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(person);
                          }}
                          className="h-7 rounded-full px-3 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        {!loading && filteredPeople.length > 0 && (
          <div className="border-t border-border p-4">
            <PaginationBar pagination={pagination} onPageChange={setPage} />
          </div>
        )}
      </Card>

      {/* Add / Edit Person Modal */}
      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) resetForm();
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <div className="flex items-center gap-2.5">
              <DialogTitle>
                {editingId ? "Edit Person Profile" : "Add Person"}
              </DialogTitle>
              <Badge
                variant="success"
                className="rounded-full px-2.5 py-0.5 font-mono text-xs"
              >
                NO DUPLICATES
              </Badge>
            </div>
            <DialogDescription>
              Create or update a reusable cast or crew profile across global
              cinema industries.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={onFormSubmit}
            noValidate
            className="flex flex-1 flex-col min-h-0 overflow-hidden"
          >
            <DialogBody>
              {apiError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{apiError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="person-name">Full Name</Label>
              <Input
                id="person-name"
                placeholder="e.g. Justine Triet"
                value={values.name}
                onChange={(e) => setField("name", e.target.value)}
              />
              {errors.name && (
                <p className="text-xs font-medium text-destructive">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Country / Origin</Label>
              <Select
                value={values.countryId}
                onValueChange={(val) => setField("countryId", val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((c) => (
                    <SelectItem key={c._id} value={c._id}>
                      {c.name} ({c.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.countryId && (
                <p className="text-xs font-medium text-destructive">
                  {errors.countryId}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Primary Professions</Label>
              <div className="flex flex-wrap gap-1.5">
                {PROFESSION_OPTIONS.map((opt) => {
                  const selected = values.professions.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleProfession(opt.value)}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              {errors.professions && (
                <p className="text-xs font-medium text-destructive">
                  {errors.professions}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="person-bio">Biography (Optional)</Label>
              <Textarea
                id="person-bio"
                rows={3}
                placeholder="Short career bio..."
                value={values.biography}
                onChange={(e) => setField("biography", e.target.value)}
              />
              {errors.biography && (
                <p className="text-xs font-medium text-destructive">
                  {errors.biography}
                </p>
              )}
            </div>
            </DialogBody>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setFormOpen(false);
                  resetForm();
                }}
                className="rounded-full"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="rounded-full"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : editingId ? (
                  "Save Changes"
                ) : (
                  "Save Person Profile"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Filmography Manager Modal */}
      <PersonFilmographyDialog
        person={filmographyTarget}
        open={Boolean(filmographyTarget)}
        onOpenChange={(open) => {
          if (!open) setFilmographyTarget(null);
        }}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            setDeleteError(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Person Profile</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {deleteTarget?.name}
              </span>
              ? Profiles linked to movie credits cannot be deleted.
            </DialogDescription>
          </DialogHeader>

          {deleteTarget && (deleteTarget.creditCount ?? 0) > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Blocked: &quot;{deleteTarget.name}&quot; is linked to{" "}
                {deleteTarget.creditCount} movie credit(s). Remove credits
                first.
              </AlertDescription>
            </Alert>
          )}

          {deleteError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{deleteError}</AlertDescription>
            </Alert>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              className="rounded-full"
            >
              Cancel
            </Button>
            {(deleteTarget?.creditCount ?? 0) === 0 && (
              <Button
                variant="destructive"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="rounded-full"
              >
                {deleting ? "Deleting..." : "Confirm Delete"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
