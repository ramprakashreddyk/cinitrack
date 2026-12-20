"use client";

import * as React from "react";
import { Building2, Search, AlertCircle, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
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
import { useCompanies, type CompanyTypeFilter } from "@/hooks/useCompanies";
import type { CompanyRecord } from "@/services/client/company.client";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { HttpClientError } from "@/lib/http/client";
import { ROUTES } from "@/config/routes";
import { TYPOGRAPHY } from "@/constants/typography";
import { cn } from "@/lib/utils";
import type { CompanyType } from "@/types";

export function CompaniesManager() {
  const {
    filteredCompanies,
    pagination,
    setPage,
    counts,
    countries,
    loading,
    listError,
    search,
    setSearch,
    typeFilter,
    setTypeFilter,
    editingId,
    values,
    errors,
    apiError,
    isSubmitting,
    setField,
    startEdit,
    resetForm,
    handleSubmit,
    toggleActive,
    deleteCompany,
  } = useCompanies();

  const [formOpen, setFormOpen] = React.useState(false);
  const [deleteTarget, setDeleteTarget] = React.useState<CompanyRecord | null>(
    null
  );
  const [deleteError, setDeleteError] = React.useState<string | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const [logoPreviewFailed, setLogoPreviewFailed] = React.useState(false);

  React.useEffect(() => {
    setLogoPreviewFailed(false);
  }, [values.logoUrl]);

  const typeTabs: { key: CompanyTypeFilter; label: string }[] = [
    { key: "ALL", label: `All (${counts.ALL})` },
    { key: "PRODUCTION", label: `Production (${counts.PRODUCTION})` },
    { key: "DISTRIBUTION", label: `Distribution (${counts.DISTRIBUTION})` },
    { key: "BOTH", label: `Both (${counts.BOTH})` },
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
      await deleteCompany(deleteTarget);
      setDeleteTarget(null);
    } catch (err) {
      setDeleteError(
        err instanceof HttpClientError
          ? err.message
          : "Cannot delete this company because it is referenced."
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
          <h1 className={TYPOGRAPHY.h2}>Companies Directory</h1>
          <p className={TYPOGRAPHY.bodySm}>
            Production, Distribution, and dual-role studios with country
            affiliations · {ROUTES.ADMIN.COMPANIES}
          </p>
        </div>

        <Button
          onClick={() => {
            resetForm();
            setFormOpen(true);
          }}
          className="rounded-full px-5 w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Company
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
            {typeTabs.map((tab) => {
              const isActive = typeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setTypeFilter(tab.key)}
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
              placeholder="Search companies..."
              aria-label="Search companies"
              className="h-9 rounded-full pl-8 text-xs"
            />
          </div>
        </div>

        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead>Company</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Country</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <TableRow key={idx}>
                  <TableCell>
                    <Skeleton className="h-4 w-40" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-24 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-28" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                  <TableCell className="text-right">
                    <Skeleton className="ml-auto h-7 w-40 rounded-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : filteredCompanies.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-44 text-center">
                  <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                    <Building2 className="h-6 w-6 opacity-50" />
                    <p className={TYPOGRAPHY.bodySm}>
                      No companies found. Click &quot;Add Company&quot; to
                      create one.
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredCompanies.map((company) => {
                const countryLabel =
                  typeof company.countryId === "object" && company.countryId
                    ? `${company.countryId.code} · ${company.countryId.name}`
                    : "—";

                return (
                  <TableRow key={company._id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary/15 font-display text-xs font-bold text-primary">
                          {company.name.slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                          <div className="inline-block rounded bg-primary/10 px-2 py-0.5 font-semibold text-foreground">
                            {company.name}
                          </div>
                          <div className="mt-0.5 font-mono text-xs text-muted-foreground tabular-nums">
                            {company.referenceCount ?? 0} linked titles
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={
                          company.type === "BOTH" ? "success" : "secondary"
                        }
                        className="rounded-full px-2.5 py-0.5 font-mono text-xs uppercase"
                      >
                        {company.type}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-muted-foreground">
                      {countryLabel}
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant={company.isActive ? "success" : "secondary"}
                        className="rounded-full px-2.5 py-0.5 font-mono text-xs uppercase"
                      >
                        {company.isActive ? "ACTIVE" : "INACTIVE"}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            startEdit(company);
                            setFormOpen(true);
                          }}
                          className="h-7 rounded-full px-3 text-xs"
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleActive(company)}
                          className="h-7 rounded-full px-3 text-xs"
                        >
                          {company.isActive ? "Deactivate" : "Activate"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(company);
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

        {!loading && filteredCompanies.length > 0 && (
          <div className="border-t border-border p-4">
            <PaginationBar pagination={pagination} onPageChange={setPage} />
          </div>
        )}
      </Card>

      {/* Add / Edit Company Popup Modal */}
      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) resetForm();
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Edit Company" : "Add Company"}
            </DialogTitle>
            <DialogDescription>
              Register a production house, distributor, or dual-role studio.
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
              <Label htmlFor="company-name">Company Name</Label>
              <Input
                id="company-name"
                placeholder="e.g. Toho Co., Ltd."
                value={values.name}
                onChange={(e) => setField("name", e.target.value)}
              />
              {errors.name && (
                <p className="text-xs font-medium text-destructive">
                  {errors.name}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Role Type</Label>
                <Select
                  value={values.type}
                  onValueChange={(val) => setField("type", val as CompanyType)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select role type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PRODUCTION">Production</SelectItem>
                    <SelectItem value="DISTRIBUTION">Distribution</SelectItem>
                    <SelectItem value="BOTH">
                      Both (Production &amp; Distribution)
                    </SelectItem>
                  </SelectContent>
                </Select>
                {errors.type && (
                  <p className="text-xs font-medium text-destructive">
                    {errors.type}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label>Country Affiliation</Label>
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
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="company-founded">Founded Year (Optional)</Label>
                <Input
                  id="company-founded"
                  type="number"
                  placeholder="e.g. 1932"
                  value={values.foundedYear}
                  onChange={(e) => setField("foundedYear", e.target.value)}
                />
                {errors.foundedYear && (
                  <p className="text-xs font-medium text-destructive">
                    {errors.foundedYear}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="company-website">Website URL (Optional)</Label>
                <Input
                  id="company-website"
                  type="url"
                  placeholder="https://..."
                  value={values.websiteUrl}
                  onChange={(e) => setField("websiteUrl", e.target.value)}
                />
                {errors.websiteUrl && (
                  <p className="text-xs font-medium text-destructive">
                    {errors.websiteUrl}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="company-desc">Description (Optional)</Label>
              <Textarea
                id="company-desc"
                rows={2}
                placeholder="Studio overview..."
                value={values.description}
                onChange={(e) => setField("description", e.target.value)}
              />
              {errors.description && (
                <p className="text-xs font-medium text-destructive">
                  {errors.description}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border px-3.5 py-2.5">
              <Label htmlFor="company-active" className="cursor-pointer">
                Active Status
              </Label>
              <Switch
                id="company-active"
                checked={values.isActive}
                onCheckedChange={(val) => setField("isActive", val)}
              />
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
                  "Save Company"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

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
            <DialogTitle>Delete Company</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-foreground">
                {deleteTarget?.name}
              </span>
              ? Companies linked to movies or regional releases cannot be
              deleted.
            </DialogDescription>
          </DialogHeader>

          {deleteTarget && (deleteTarget.referenceCount ?? 0) > 0 && (
            <DialogBody>
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Blocked: &quot;{deleteTarget.name}&quot; is linked to{" "}
                  {deleteTarget.referenceCount} movie/release record(s).
                  Deactivate it instead.
                </AlertDescription>
              </Alert>
            </DialogBody>
          )}

          {deleteError && (
            <DialogBody>
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{deleteError}</AlertDescription>
              </Alert>
            </DialogBody>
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
