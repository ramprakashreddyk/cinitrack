"use client";

import { useState, useEffect, useCallback } from "react";
import {
  personClient,
  type PersonRecord,
  type PersonRoleFilter,
} from "@/services/client/person.client";
import {
  masterDataClient,
  type MasterDataRecord,
} from "@/services/client/master-data.client";
import { HttpClientError } from "@/lib/http/client";
import { personSchema } from "@/lib/validations";
import { useDebounce } from "@/hooks/use-debounce";
import { toast } from "@/components/ui/toaster";
import type { PaginationMeta, PersonProfession } from "@/types";

export type PeopleRoleFilter = PersonRoleFilter;

export interface PersonFormValues {
  name: string;
  countryId: string;
  professions: PersonProfession[];
  profileImageUrl: string;
  biography: string;
}

export interface PersonFormErrors {
  name?: string;
  countryId?: string;
  professions?: string;
  profileImageUrl?: string;
  biography?: string;
}

const INITIAL_VALUES: PersonFormValues = {
  name: "",
  countryId: "",
  professions: ["ACTOR"],
  profileImageUrl: "",
  biography: "",
};

const EMPTY_PAGINATION: PaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

const EMPTY_COUNTS: Record<PersonRoleFilter, number> = {
  ALL: 0,
  ACTORS: 0,
  DIRECTORS: 0,
  CREW: 0,
};

export function usePeople() {
  const [people, setPeople] = useState<PersonRecord[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>(EMPTY_PAGINATION);
  const [counts, setCounts] = useState<Record<PersonRoleFilter, number>>(
    EMPTY_COUNTS
  );
  const [countries, setCountries] = useState<MasterDataRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [search, setSearchState] = useState("");
  const debouncedSearch = useDebounce(search, 200);
  const [roleFilter, setRoleFilterState] = useState<PeopleRoleFilter>("ALL");
  const [page, setPage] = useState(1);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<PersonFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<PersonFormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setSearch = useCallback((value: string) => {
    setSearchState(value);
  }, []);

  const setRoleFilter = useCallback((value: PeopleRoleFilter) => {
    setRoleFilterState(value);
    setPage(1);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setListError(null);
    try {
      const [peopleRes, masterData, roleCounts] = await Promise.all([
        personClient.listPaged({
          page,
          limit: 10,
          search: debouncedSearch,
          roleFilter,
        }),
        masterDataClient.getAll(false),
        personClient.getRoleCounts(),
      ]);
      setPeople(peopleRes.items);
      setPagination(peopleRes.pagination);
      setCountries(masterData.countries);
      setCounts(roleCounts);
    } catch (err) {
      const message =
        err instanceof HttpClientError
          ? err.message
          : "Failed to load people directory.";
      setListError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, roleFilter]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const setField = useCallback(
    <K extends keyof PersonFormValues>(field: K, value: PersonFormValues[K]) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
      setApiError(null);
    },
    []
  );

  const toggleProfession = useCallback((profession: PersonProfession) => {
    setValues((prev) => {
      const exists = prev.professions.includes(profession);
      const next = exists
        ? prev.professions.filter((p) => p !== profession)
        : [...prev.professions, profession];
      return { ...prev, professions: next };
    });
    setErrors((prev) => ({ ...prev, professions: undefined }));
    setApiError(null);
  }, []);

  const resetForm = useCallback(() => {
    setEditingId(null);
    setValues(INITIAL_VALUES);
    setErrors({});
    setApiError(null);
  }, []);

  const startEdit = useCallback((person: PersonRecord) => {
    setEditingId(person._id);
    const resolvedCountryId =
      typeof person.countryId === "object" && person.countryId
        ? person.countryId._id
        : person.countryId || "";
    setValues({
      name: person.name,
      countryId: resolvedCountryId,
      professions: person.professions,
      profileImageUrl: person.profileImageUrl || "",
      biography: person.biography || "",
    });
    setErrors({});
    setApiError(null);
  }, []);

  const validate = (): boolean => {
    const parsed = personSchema.safeParse({
      name: values.name,
      countryId: values.countryId,
      professions: values.professions,
      profileImageUrl: values.profileImageUrl.trim() || null,
      biography: values.biography.trim() || null,
    });

    if (parsed.success) {
      setErrors({});
      return true;
    }

    const fieldErrors: PersonFormErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof PersonFormErrors | undefined;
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
        countryId: values.countryId,
        professions: values.professions,
        profileImageUrl: values.profileImageUrl.trim() || null,
        biography: values.biography.trim() || null,
      };

      if (editingId) {
        await personClient.update(editingId, payload);
        toast.success(`Updated "${payload.name}" successfully.`);
      } else {
        await personClient.create(payload);
        toast.success(`Added "${payload.name}" to talent directory.`);
      }

      resetForm();
      await fetchAll();
      return true;
    } catch (err) {
      const message =
        err instanceof HttpClientError
          ? err.message
          : "Failed to save person profile.";
      setApiError(message);
      toast.error(message);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const deletePerson = async (person: PersonRecord) => {
    await personClient.delete(person._id);
    toast.success(`Removed "${person.name}" from directory.`);
    if (editingId === person._id) {
      resetForm();
    }
    await fetchAll();
  };

  return {
    people,
    filteredPeople: people,
    pagination,
    page,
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
  };
}
