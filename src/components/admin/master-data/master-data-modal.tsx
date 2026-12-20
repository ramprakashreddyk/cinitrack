"use client";

import * as React from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogBody,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { HttpClientError } from "@/lib/http/client";
import type { MasterDataTab } from "@/hooks/use-master-data";
import type { MasterDataRecord } from "@/services/client/master-data.client";
import type { MasterDataType } from "@/types";

export interface CountryOption {
  _id: string;
  code: string;
  name: string;
}

interface MasterDataModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeTab: MasterDataTab;
  editingItem: MasterDataRecord | null;
  countries: CountryOption[];
  onSubmitRecord: (
    tab: MasterDataTab,
    payload: Record<string, unknown>,
    editingId?: string
  ) => Promise<void>;
}

const TAB_SINGULAR: Record<MasterDataTab, string> = {
  COUNTRY: "Country",
  FILM_INDUSTRY: "Film Industry",
  GENRE: "Genre",
  LANGUAGE: "Language",
  CERTIFICATION: "Certification",
  PRODUCTION_TYPE: "Production Type",
};

export function MasterDataModal({
  open,
  onOpenChange,
  activeTab,
  editingItem,
  countries,
  onSubmitRecord,
}: MasterDataModalProps) {
  const [name, setName] = React.useState("");
  const [code, setCode] = React.useState("");
  const [continent, setContinent] = React.useState("");
  const [countryId, setCountryId] = React.useState<string>("");
  const [description, setDescription] = React.useState("");
  const [displayOrder, setDisplayOrder] = React.useState("0");
  const [isActive, setIsActive] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingItem) {
      setName(editingItem.name || "");
      setCode(editingItem.code || "");
      setContinent(editingItem.continent || "");
      const resolvedCountryId =
        typeof editingItem.countryId === "object" && editingItem.countryId
          ? editingItem.countryId._id
          : editingItem.countryId || "";
      setCountryId(resolvedCountryId);
      setDescription(editingItem.description || "");
      setDisplayOrder(String(editingItem.displayOrder ?? 0));
      setIsActive(editingItem.isActive);
    } else {
      setName("");
      setCode("");
      setContinent("");
      setCountryId("");
      setDescription("");
      setDisplayOrder("0");
      setIsActive(true);
    }
  }, [open, editingItem]);

  const needsCountry =
    activeTab === "FILM_INDUSTRY" || activeTab === "CERTIFICATION";
  const isCountry = activeTab === "COUNTRY";
  const isIndustry = activeTab === "FILM_INDUSTRY";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      let payload: Record<string, unknown>;

      if (isCountry) {
        payload = {
          name: name.trim(),
          code: code.trim().toUpperCase(),
          continent: continent.trim(),
          isActive,
        };
      } else if (isIndustry) {
        payload = {
          name: name.trim(),
          countryId,
          description: description.trim() || null,
          isActive,
        };
      } else {
        payload = {
          type: activeTab as MasterDataType,
          name: name.trim(),
          code: code.trim().toLowerCase(),
          countryId:
            activeTab === "CERTIFICATION" && countryId ? countryId : null,
          description: description.trim() || null,
          displayOrder: Number(displayOrder) || 0,
          isActive,
        };
      }

      await onSubmitRecord(activeTab, payload, editingItem?._id);
      onOpenChange(false);
    } catch (err) {
      setError(
        err instanceof HttpClientError
          ? err.message
          : "Failed to save record. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {editingItem
              ? `Edit ${TAB_SINGULAR[activeTab]}`
              : `Add ${TAB_SINGULAR[activeTab]}`}
          </DialogTitle>
          <DialogDescription>
            Manage global taxonomy values used across CineTrack.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col min-h-0 overflow-hidden"
        >
          <DialogBody>
            {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="md-name">Name</Label>
            <Input
              id="md-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={`Enter ${TAB_SINGULAR[activeTab].toLowerCase()} name`}
            />
          </div>

          {!isIndustry && (
            <div className="space-y-1.5">
              <Label htmlFor="md-code">
                {isCountry ? "ISO Code (2 letters)" : "Code"}
              </Label>
              <Input
                id="md-code"
                required
                value={code}
                maxLength={isCountry ? 2 : 50}
                onChange={(e) => setCode(e.target.value)}
                placeholder={isCountry ? "e.g. IN, US, KR" : "e.g. sci-fi, pg-13"}
              />
            </div>
          )}

          {isCountry && (
            <div className="space-y-1.5">
              <Label htmlFor="md-continent">Continent</Label>
              <Input
                id="md-continent"
                required
                value={continent}
                onChange={(e) => setContinent(e.target.value)}
                placeholder="e.g. Asia, Europe, North America"
              />
            </div>
          )}

          {needsCountry && (
            <div className="space-y-1.5">
              <Label>
                Country {activeTab === "CERTIFICATION" ? "(Optional)" : ""}
              </Label>
              <Select value={countryId} onValueChange={setCountryId}>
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
            </div>
          )}

          {!isCountry && (
            <div className="space-y-1.5">
              <Label htmlFor="md-desc">Description (Optional)</Label>
              <Input
                id="md-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description"
              />
            </div>
          )}

          {!isCountry && !isIndustry && (
            <div className="space-y-1.5">
              <Label htmlFor="md-order">Display Order</Label>
              <Input
                id="md-order"
                type="number"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
              />
            </div>
          )}

          <div className="flex items-center justify-between rounded-lg border border-border px-3.5 py-2.5">
            <Label htmlFor="md-active" className="cursor-pointer">
              Active Status
            </Label>
            <Switch
              id="md-active"
              checked={isActive}
              onCheckedChange={setIsActive}
            />
          </div>
          </DialogBody>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-full"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="rounded-full"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : editingItem ? (
                "Save Changes"
              ) : (
                `Create ${TAB_SINGULAR[activeTab]}`
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
