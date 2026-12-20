"use client";

import { useState, useEffect, useCallback } from "react";
import {
  companyClient,
  type CompanyRecord,
} from "@/services/client/company.client";
import {
  masterDataClient,
  type MasterDataRecord,
} from "@/services/client/master-data.client";
import { HttpClientError } from "@/lib/http/client";
import { companySchema } from "@/lib/validations";
import { useDebounce } from "@/hooks/use-debounce";
import { toast } from "@/components/ui/toaster";
import type { CompanyType, PaginationMeta } from "@/types";

export type CompanyTypeFilter = "ALL" | CompanyType;

export interface CompanyFormValues {
  name: string;
  type: CompanyType;
  countryId: string;
  foundedYear: string;
  logoUrl: string;
  websiteUrl: string;
  description: string;
  isActive: boolean;
}

export interface CompanyFormErrors {
  name?: string;
  type?: string;
  countryId?: string;
  foundedYear?: string;
  logoUrl?: string;
  websiteUrl?: string;
  description?: string;
}

const INITIAL_VALUES: CompanyFormValues = {
  name: "",
  type: "BOTH",
  countryId: "",
  foundedYear: "",
  logoUrl: "",
  websiteUrl: "",
  description: "",
  isActive: true,
};

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

const EMPTY_COUNTS: Record<CompanyTypeFilter, number> = {
  ALL: 0,
  PRODUCTION: 0,
  DISTRIBUTION: 0,
  BOTH: 0,
};

export function useCompanies() {
  const [companies, setCompanies] = useState<CompanyRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(EMPTY_PAGINATION);
  const [counts, setCounts] = useState<Record<CompanyTypeFilter, number>>(
    EMPTY_COUNTS
  );
  const [countries, setCountries] = useState<MasterDataRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [search, setSearchState] = useState("");
  const debouncedSearch = useDebounce(search, 200);
  const [typeFilter, setTypeFilterState] = useState<CompanyTypeFilter>("ALL");
  const [page, setPage] = useState(1);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<CompanyFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<CompanyFormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setSearch = useCallback((value: string) => {
    setSearchState(value);
  }, []);

  const setTypeFilter = useCallback((value: CompanyTypeFilter) => {
    setTypeFilterState(value);
    setPage(1);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setListError(null);
    try {
      const [companiesRes, masterData, typeCounts] = await Promise.all([
        companyClient.listPaged({
          page,
          limit: 10,
          search: debouncedSearch,
          type: typeFilter !== "ALL" ? typeFilter : undefined,
        }),
        masterDataClient.getAll(false),
        companyClient.getTypeCounts(),
      ]);
      setCompanies(companiesRes.items);
      setPagination(companiesRes.pagination);
      setCountries(masterData.countries);
      setCounts(typeCounts);
    } catch (err) {
      const message =
        err instanceof HttpClientError
          ? err.message
          : "Failed to load companies directory.";
      setListError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, typeFilter]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const setField = useCallback(
    <K extends keyof CompanyFormValues>(
      field: K,
      value: CompanyFormValues[K]
    ) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
      setApiError(null);
    },
    []
  );

  const resetForm = useCallback(() => {
    setEditingId(null);
    setValues(INITIAL_VALUES);
    setErrors({});
    setApiError(null);
  }, []);

  const startEdit = useCallback((company: CompanyRecord) => {
    setEditingId(company._id);
    const resolvedCountryId =
      typeof company.countryId === "object" && company.countryId
        ? company.countryId._id
        : company.countryId || "";
    setValues({
      name: company.name,
      type: company.type,
      countryId: resolvedCountryId,
      foundedYear: company.foundedYear ? String(company.foundedYear) : "",
      logoUrl: company.logoUrl || "",
      websiteUrl: company.websiteUrl || "",
      description: company.description || "",
      isActive: company.isActive,
    });
    setErrors({});
    setApiError(null);
  }, []);

  const validate = (): boolean => {
    const parsed = companySchema.safeParse({
      name: values.name,
      type: values.type,
      countryId: values.countryId,
      foundedYear: values.foundedYear.trim()
        ? Number(values.foundedYear)
        : null,
      logoUrl: values.logoUrl.trim() || null,
      websiteUrl: values.websiteUrl.trim() || null,
      description: values.description.trim() || null,
      isActive: values.isActive,
    });

    if (parsed.success) {
      setErrors({});
      return true;
    }

    const fieldErrors: CompanyFormErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof CompanyFormErrors | undefined;
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    setErrors(fieldErrors);
    return false;
  };

  const handleSubmit = async (e: React.FormEvent): Promise<boolean> => {
    e.preventDefault();
    if (isSubmitting) return false;

    setApiError(null);
    if (!validate()) return false;

    setIsSubmitting(true);
    try {
      const payload = {
        name: values.name.trim(),
        type: values.type,
        countryId: values.countryId,
        foundedYear: values.foundedYear.trim()
          ? Number(values.foundedYear)
          : null,
        logoUrl: values.logoUrl.trim() || null,
        websiteUrl: values.websiteUrl.trim() || null,
        description: values.description.trim() || null,
        isActive: values.isActive,
      };

      if (editingId) {
        await companyClient.update(editingId, payload);
        toast.success(`Updated "${payload.name}" successfully.`);
      } else {
        await companyClient.create(payload);
        toast.success(`Added "${payload.name}" to companies directory.`);
      }

      resetForm();
      await fetchAll();
      return true;
    } catch (err) {
      const message =
        err instanceof HttpClientError
          ? err.message
          : "Failed to save company.";
      setApiError(message);
      toast.error(message);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleActive = async (company: CompanyRecord) => {
    try {
      const nextState = !company.isActive;
      await companyClient.update(company._id, { isActive: nextState });
      toast.success(
        `"${company.name}" ${nextState ? "activated" : "deactivated"} successfully.`
      );
      await fetchAll();
    } catch (err) {
      const message =
        err instanceof HttpClientError
          ? err.message
          : "Failed to update company status.";
      toast.error(message);
    }
  };

  const deleteCompany = async (company: CompanyRecord) => {
    await companyClient.delete(company._id);
    toast.success(`Removed "${company.name}" from directory.`);
    if (editingId === company._id) {
      resetForm();
    }
    await fetchAll();
  };

  return {
    companies,
    filteredCompanies: companies,
    pagination,
    page,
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
  };
}
