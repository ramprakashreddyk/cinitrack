"use client";

import * as React from "react";
import { Plus, Search, AlertCircle, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  MasterDataModal,
  type CountryOption,
} from "@/components/admin/master-data/master-data-modal";
import { useMasterData, type MasterDataTab } from "@/hooks/use-master-data";
import { useDebounce } from "@/hooks/use-debounce";
import type { MasterDataRecord } from "@/services/client/master-data.client";
import { HttpClientError } from "@/lib/http/client";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";

interface TabConfig {
  key: MasterDataTab;
  label: string;
  singular: string;
}

const TABS: TabConfig[] = [
  { key: "COUNTRY", label: "COUNTRIES", singular: "Country" },
  { key: "FILM_INDUSTRY", label: "FILM INDUSTRIES", singular: "Film Industry" },
  { key: "GENRE", label: "GENRES", singular: "Genre" },
  { key: "LANGUAGE", label: "LANGUAGES", singular: "Language" },
  { key: "CERTIFICATION", label: "CERTIFICATIONS", singular: "Certification" },
  { key: "PRODUCTION_TYPE", label: "PROD. TYPES", singular: "Production Type" },
];

export function MasterDataManager() {
  const {
    data,
    loading,
    error,
    saveRecord,
    toggleActive,
    deleteRecord,
  } = useMasterData();

  const [activeTab, setActiveTab] = React.useState<MasterDataTab>("COUNTRY");
  const [search, setSearch] = React.useState("");
  const debouncedSearch = useDebounce(search, 200);
  const [activeOnly, setActiveOnly] = React.useState(false);

  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState<MasterDataRecord | null>(
    null
  );

  const [deleteTarget, setDeleteTarget] =
    React.useState<MasterDataRecord | null>(null);
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const [deleting, setDeleting] = React.useState(false);

  const tabCounts: Record<MasterDataTab, number> = {
    COUNTRY: data.countries.length,
    FILM_INDUSTRY: data.filmIndustries.length,
    GENRE: data.genres.length,
    LANGUAGE: data.languages.length,
    CERTIFICATION: data.certifications.length,
    PRODUCTION_TYPE: data.productionTypes.length,
  };

  const currentTabConfig = TABS.find((t) => t.key === activeTab) ?? TABS[0];

  const filteredRows = React.useMemo(() => {
    const tabMap: Record<MasterDataTab, MasterDataRecord[]> = {
      COUNTRY: data.countries,
      FILM_INDUSTRY: data.filmIndustries,
      GENRE: data.genres,
      LANGUAGE: data.languages,
      CERTIFICATION: data.certifications,
      PRODUCTION_TYPE: data.productionTypes,
    };

    const base = tabMap[activeTab];

    return base.filter((row) => {
      if (activeOnly && !row.isActive) return false;
      if (debouncedSearch.trim()) {
        const q = debouncedSearch.trim().toLowerCase();
        const countryName =
          typeof row.countryId === "object" && row.countryId
            ? row.countryId.name.toLowerCase()
            : "";
        return (
          row.name.toLowerCase().includes(q) ||
          (row.code?.toLowerCase().includes(q) ?? false) ||
          (row.continent?.toLowerCase().includes(q) ?? false) ||
          countryName.includes(q)
        );
      }
      return true;
    });
  }, [activeTab, data, activeOnly, debouncedSearch]);

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteRecord(activeTab, deleteTarget);
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(
        err instanceof HttpClientError
          ? err.message
          : "Cannot delete this record because it is referenced."
      );
    } finally {
      setDeleting(false);
    }
  }

  const countryOptions: CountryOption[] = data.countries.map((c) => ({
    _id: c._id,
    code: c.code ?? "",
    name: c.name,
  }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className={TYPOGRAPHY.h2}>Master Data Management</h1>
          <p className={TYPOGRAPHY.bodySm}>
            Centralized taxonomy for Countries, Film Industries, Genres,
            Languages, Certifications &amp; Production Types ·{" "}
            {ROUTES.ADMIN.MASTER_DATA}
          </p>
        </div>

        <Button
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
          className="rounded-full px-5 w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          Add {currentTabConfig.singular}
        </Button>
      </div>

      {/* 6 Category Stat-Tab Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setActiveTab(tab.key);
                setSearch("");
              }}
              className={cn(
                "flex flex-col items-start justify-between rounded-xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive
                  ? "border-editorial bg-editorial text-editorial-foreground shadow-md"
                  : "border-border bg-card text-card-foreground hover:bg-muted/40"
              )}
            >
              <span
                className={cn(
                  "font-mono text-xs uppercase tracking-wider",
                  isActive
                    ? "text-editorial-foreground/75"
                    : "text-muted-foreground"
                )}
              >
                {tab.label}
              </span>
              <span className="mt-2 text-2xl font-bold tracking-tight">
                {loading ? "—" : tabCounts[tab.key]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, code, or region..."
            className="rounded-full pl-9"
          />
        </div>

        <div className="inline-flex w-fit items-center rounded-full border border-border bg-card p-1">
          <button
            type="button"
            onClick={() => setActiveOnly(false)}
            className={cn(
              "rounded-full px-3.5 py-1 text-xs font-medium transition-colors",
              !activeOnly
                ? "bg-editorial text-editorial-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setActiveOnly(true)}
            className={cn(
              "rounded-full px-3.5 py-1 text-xs font-medium transition-colors",
              activeOnly
                ? "bg-editorial text-editorial-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Active Only
          </button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Data Table */}
      <Card className="overflow-hidden rounded-xl border-border bg-card shadow-sm">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead>Name</TableHead>
              {activeTab !== "FILM_INDUSTRY" && <TableHead>Code</TableHead>}
              {activeTab === "COUNTRY" && <TableHead>Continent</TableHead>}
              {(activeTab === "FILM_INDUSTRY" ||
                activeTab === "CERTIFICATION") && <TableHead>Country</TableHead>}
              {activeTab !== "COUNTRY" && activeTab !== "FILM_INDUSTRY" && (
                <TableHead>Order</TableHead>
              )}
              <TableHead>Referenced By</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <TableRow key={idx}>
                  <TableCell>
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="ml-auto h-7 w-40 rounded-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : filteredRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-40 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                    <Database className="h-6 w-6 opacity-50" />
                    <p className={TYPOGRAPHY.bodySm}>
                      No {currentTabConfig.label.toLowerCase()} found matching
                      your filters.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredRows.map((row) => {
                const countryLabel =
                  typeof row.countryId === "object" && row.countryId
                    ? `${row.countryId.name} (${row.countryId.code})`
                    : "—";

                return (
                  <TableRow key={row._id}>
                    <TableCell className="font-medium text-foreground">
                      {row.name}
                    </TableCell>

                    {activeTab !== "FILM_INDUSTRY" && (
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {row.code}
                      </TableCell>
                    )}

                    {activeTab === "COUNTRY" && (
                      <TableCell className="text-muted-foreground">
                        {row.continent}
                      </TableCell>
                    )}

                    {(activeTab === "FILM_INDUSTRY" ||
                      activeTab === "CERTIFICATION") && (
                        <TableCell className="text-muted-foreground">
                          {countryLabel}
                        </TableCell>
                      )}

                    {activeTab !== "COUNTRY" &&
                      activeTab !== "FILM_INDUSTRY" && (
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {row.displayOrder ?? 0}
                        </TableCell>
                      )}

                    <TableCell className="font-mono text-xs text-muted-foreground tabular-nums">
                      {row.referenceCount ?? 0} records
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={row.isActive ? "success" : "secondary"}
                        className="rounded-full px-2.5 py-0.5 font-mono text-xs uppercase"
                      >
                        {row.isActive ? "ACTIVE" : "INACTIVE"}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setEditingItem(row);
                            setModalOpen(true);
                          }}
                          className="h-7 rounded-full px-3 text-xs"
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleActive(activeTab, row)}
                          className="h-7 rounded-full px-3 text-xs"
                        >
                          {row.isActive ? "Deactivate" : "Activate"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(row);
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
      </Card>

      {/* Add / Edit Modal */}
      <MasterDataModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        activeTab={activeTab}
        editingItem={editingItem}
        countries={countryOptions}
        onSubmitRecord={saveRecord}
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
            <DialogTitle>Delete {currentTabConfig.singular}</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {deleteTarget?.name}
              </span>
              ? Records referenced by movies, people, or companies cannot be
              deleted.
            </DialogDescription>
          </DialogHeader>

          {deleteTarget && (deleteTarget.referenceCount ?? 0) > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Blocked: &quot;{deleteTarget.name}&quot; is referenced by{" "}
                {deleteTarget.referenceCount} record(s). Deactivate it instead of
                deleting.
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
            {(deleteTarget?.referenceCount ?? 0) === 0 && (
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
