"use client";

import * as React from "react";
import {
  masterDataClient,
  type AllMasterDataPayload,
  type MasterDataRecord,
} from "@/services/client/master-data.client";
import { HttpClientError } from "@/lib/http/client";
import { toast } from "@/components/ui/toaster";

export type MasterDataTab =
  | "COUNTRY"
  | "FILM_INDUSTRY"
  | "GENRE"
  | "LANGUAGE"
  | "CERTIFICATION"
  | "PRODUCTION_TYPE";

export function useMasterData() {
  const [data, setData] = React.useState<AllMasterDataPayload>({
    countries: [],
    filmIndustries: [],
    genres: [],
    languages: [],
    certifications: [],
    productionTypes: [],
  });
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchAll = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = await masterDataClient.getAll(true);
      setData(payload);
    } catch (err) {
      const message =
        err instanceof HttpClientError
          ? err.message
          : "Failed to load master data.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  async function saveRecord(
    tab: MasterDataTab,
    payload: Record<string, unknown>,
    editingId?: string
  ) {
    if (tab === "COUNTRY") {
      if (editingId) {
        await masterDataClient.updateCountry(editingId, payload);
        toast.success("Country updated successfully.");
      } else {
        await masterDataClient.createCountry(payload);
        toast.success("Country created successfully.");
      }
    } else if (tab === "FILM_INDUSTRY") {
      if (editingId) {
        await masterDataClient.updateFilmIndustry(editingId, payload);
        toast.success("Film industry updated successfully.");
      } else {
        await masterDataClient.createFilmIndustry(payload);
        toast.success("Film industry created successfully.");
      }
    } else {
      if (editingId) {
        await masterDataClient.updateItem(editingId, payload);
        toast.success("Taxonomy item updated successfully.");
      } else {
        await masterDataClient.createItem(payload);
        toast.success("Taxonomy item created successfully.");
      }
    }
    await fetchAll();
  }

  async function toggleActive(tab: MasterDataTab, row: MasterDataRecord) {
    try {
      const nextState = !row.isActive;
      if (tab === "COUNTRY") {
        await masterDataClient.updateCountry(row._id, { isActive: nextState });
      } else if (tab === "FILM_INDUSTRY") {
        await masterDataClient.updateFilmIndustry(row._id, {
          isActive: nextState,
        });
      } else {
        await masterDataClient.updateItem(row._id, { isActive: nextState });
      }
      toast.success(
        `"${row.name}" ${nextState ? "activated" : "deactivated"} successfully.`
      );
      await fetchAll();
    } catch (err) {
      const message =
        err instanceof HttpClientError
          ? err.message
          : "Failed to update status.";
      toast.error(message);
    }
  }

  async function deleteRecord(tab: MasterDataTab, row: MasterDataRecord) {
    if (tab === "COUNTRY") {
      await masterDataClient.deleteCountry(row._id);
    } else if (tab === "FILM_INDUSTRY") {
      await masterDataClient.deleteFilmIndustry(row._id);
    } else {
      await masterDataClient.deleteItem(row._id);
    }
    toast.success(`"${row.name}" deleted permanently.`);
    await fetchAll();
  }

  return {
    data,
    loading,
    error,
    refresh: fetchAll,
    saveRecord,
    toggleActive,
    deleteRecord,
  };
}
