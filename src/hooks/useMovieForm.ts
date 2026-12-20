"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  movieClient,
  type MovieRecord,
  type MovieCreditRecord,
  type MovieReleaseRecord,
} from "@/services/client/movie.client";
import {
  masterDataClient,
  type AllMasterDataPayload,
} from "@/services/client/master-data.client";
import { HttpClientError } from "@/lib/http/client";
import { formatCompactInput, parseCompactAmount } from "@/lib/currency-input";
import {
  movieSchema,
  movieCreditBodySchema,
  movieReleaseBodySchema,
  type MovieCreditBodyInput,
  type MovieReleaseInput,
} from "@/lib/validations";

type MovieReleaseBodyInput = Omit<MovieReleaseInput, "movieId">;
import { RELEASE_STATUSES_BY_TYPE } from "@/constants/movie-status";
import { ROUTES } from "@/config/routes";
import { toast } from "@/components/ui/toaster";
import type {
  BoxOfficeVerdict,
  GlobalReleaseStatus,
  MovieDepartment,
  MovieReleaseStatus,
  ProductionType,
  PublicationStatus,
  ReleaseType,
} from "@/types";

export interface CreditDraft {
  localId: string;
  personId: string;
  personName: string;
  department: MovieDepartment;
  role: string;
  characterName: string;
  billingOrder: number;
  isLead: boolean;
}

export interface ReleaseDraft {
  localId: string;
  _id?: string;
  countryId: string;
  countryLabel: string;
  releaseType: ReleaseType;
  releaseDate: string;
  releaseDatePrecision: "EXACT" | "MONTH" | "QUARTER" | "YEAR" | "TBD";
  expectedReleaseWindow: string;
  releaseStatus: MovieReleaseStatus;
  certification: string;
  distributorId: string;
  distributorName: string;
  streamingPlatform: string;
}

export interface CompanyChip {
  _id: string;
  name: string;
}

export interface MovieFormValues {
  title: string;
  originalTitle: string;
  tagline: string;
  shortDescription: string;
  synopsis: string;
  runtime: string;
  originCountryId: string;
  filmIndustryId: string;
  originalLanguage: string;
  availableLanguages: string[];
  genreIds: string[];
  productionCompanies: CompanyChip[];
  productionType: ProductionType;
  posterUrl: string;
  bannerUrl: string;
  galleryUrlsText: string;
  trailerUrl: string;
  teaserUrl: string;
  primaryReleaseDate: string;
  globalReleaseStatus: GlobalReleaseStatus;
  festivalBucketId: string;
  budget: string;
  grossCollection: string;
  currency: string;
  boxOfficeVerdict: BoxOfficeVerdict | "";
  seoTitle: string;
  seoDescription: string;
}

export type MovieFormErrors = Partial<Record<keyof MovieFormValues | "general", string>>;

const TODAY_ISO = new Date().toISOString().slice(0, 10);

const INITIAL_VALUES: MovieFormValues = {
  title: "",
  originalTitle: "",
  tagline: "",
  shortDescription: "",
  synopsis: "",
  runtime: "120",
  originCountryId: "",
  filmIndustryId: "",
  originalLanguage: "en",
  availableLanguages: [],
  genreIds: [],
  productionCompanies: [],
  productionType: "THEATRICAL",
  posterUrl: "",
  bannerUrl: "",
  galleryUrlsText: "",
  trailerUrl: "",
  teaserUrl: "",
  primaryReleaseDate: "",
  globalReleaseStatus: "PLANNED",
  festivalBucketId: "",
  budget: "",
  grossCollection: "",
  currency: "USD",
  boxOfficeVerdict: "",
  seoTitle: "",
  seoDescription: "",
};

function getRefId(ref: string | { _id: string } | null | undefined): string {
  if (!ref) return "";
  return typeof ref === "string" ? ref : ref._id;
}

function toDateInputValue(iso: string | undefined | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

function mapMovieToForm(movie: MovieRecord): MovieFormValues {
  const companies: CompanyChip[] = (movie.productionCompanyIds ?? []).map((c) =>
    typeof c === "string" ? { _id: c, name: c } : { _id: c._id, name: c.name }
  );

  return {
    title: movie.title ?? "",
    originalTitle: movie.originalTitle ?? "",
    tagline: movie.tagline ?? "",
    shortDescription: movie.shortDescription ?? "",
    synopsis: movie.synopsis ?? "",
    runtime: String(movie.runtime ?? 120),
    originCountryId: getRefId(movie.originCountryId),
    filmIndustryId: getRefId(movie.filmIndustryId),
    originalLanguage: movie.originalLanguage ?? "en",
    availableLanguages: movie.availableLanguages ?? [],
    genreIds: (movie.genreIds ?? []).map((g) => getRefId(g)).filter(Boolean),
    productionCompanies: companies,
    productionType: movie.productionType ?? "THEATRICAL",
    posterUrl: movie.posterUrl ?? "",
    bannerUrl: movie.bannerUrl ?? "",
    galleryUrlsText: (movie.galleryUrls ?? []).join("\n"),
    trailerUrl: movie.trailerUrl ?? "",
    teaserUrl: movie.teaserUrl ?? "",
    primaryReleaseDate: toDateInputValue(movie.primaryReleaseDate),
    globalReleaseStatus: movie.globalReleaseStatus ?? "PLANNED",
    festivalBucketId: movie.festivalBucketId ?? "",
    budget: formatCompactInput(movie.budget, movie.currency),
    grossCollection: formatCompactInput(movie.grossCollection, movie.currency),
    currency: movie.currency ?? "USD",
    boxOfficeVerdict: movie.boxOfficeVerdict ?? "",
    seoTitle: movie.seoTitle ?? "",
    seoDescription: movie.seoDescription ?? "",
  };
}

function mapCreditToDraft(c: MovieCreditRecord): CreditDraft {
  const person = typeof c.personId === "object" ? c.personId : null;
  return {
    localId: c._id,
    personId: person ? person._id : String(c.personId),
    personName: person?.name ?? "Unknown",
    department: c.department,
    role: c.role,
    characterName: c.characterName ?? "",
    billingOrder: c.billingOrder ?? 0,
    isLead: Boolean(c.isLead),
  };
}

function mapReleaseToDraft(r: MovieReleaseRecord): ReleaseDraft {
  const country = typeof r.countryId === "object" ? r.countryId : null;
  const dist = typeof r.distributorId === "object" ? r.distributorId : null;
  return {
    localId: r._id,
    _id: r._id,
    countryId: country ? country._id : String(r.countryId),
    countryLabel: country ? `${country.code} · ${country.name}` : String(r.countryId),
    releaseType: r.releaseType,
    releaseDate: toDateInputValue(r.releaseDate),
    releaseDatePrecision: (r.releaseDatePrecision as ReleaseDraft["releaseDatePrecision"]) ?? "EXACT",
    expectedReleaseWindow: r.expectedReleaseWindow ?? "",
    releaseStatus: r.releaseStatus,
    certification: r.certification ?? "",
    distributorId: dist ? dist._id : r.distributorId ? String(r.distributorId) : "",
    distributorName: dist?.name ?? "",
    streamingPlatform: r.streamingPlatform ?? "",
  };
}

export function useMovieForm(movieId?: string) {
  const router = useRouter();
  const isEdit = Boolean(movieId);

  const [values, setValues] = useState<MovieFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<MovieFormErrors>({});
  const [movieMeta, setMovieMeta] = useState<MovieRecord | null>(null);
  const [masterData, setMasterData] = useState<AllMasterDataPayload | null>(null);

  const [credits, setCredits] = useState<CreditDraft[]>([]);
  const [releases, setReleases] = useState<ReleaseDraft[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const cancelled = { current: false };

    async function init() {
      setIsLoading(true);
      setLoadError(null);
      try {
        if (movieId) {
          const [master, movie, creditList, releaseList] = await Promise.all([
            masterDataClient.getAll(false),
            movieClient.getById(movieId),
            movieClient.listCredits(movieId),
            movieClient.listReleases(movieId),
          ]);
          if (cancelled.current) return;
          setMasterData(master);
          setMovieMeta(movie);
          setValues(mapMovieToForm(movie));
          setCredits(creditList.map(mapCreditToDraft));
          setReleases(releaseList.map(mapReleaseToDraft));
        } else {
          const master = await masterDataClient.getAll(false);
          if (cancelled.current) return;
          setMasterData(master);
          setMovieMeta(null);
          setErrors({});
          setCredits([]);
          setReleases([]);
          setValues({
            ...INITIAL_VALUES,
            originCountryId: master.countries[0]?._id || "",
            originalLanguage:
              master.languages[0]?.code?.toLowerCase() || "en",
          });
        }
      } catch (err) {
        if (cancelled.current) return;
        const msg =
          err instanceof HttpClientError ? err.message : "Failed to load movie data";
        setLoadError(msg);
        toast.error(msg);
      } finally {
        if (!cancelled.current) setIsLoading(false);
      }
    }

    init();
    return () => {
      cancelled.current = true;
    };
  }, [movieId]);

  const setField = useCallback(
    <K extends keyof MovieFormValues>(field: K, val: MovieFormValues[K]) => {
      setValues((prev) => ({ ...prev, [field]: val }));
      setErrors((prev) => ({ ...prev, [field]: undefined, general: undefined }));
    },
    []
  );

  const toggleGenre = useCallback((genreId: string) => {
    setValues((prev) => {
      const exists = prev.genreIds.includes(genreId);
      const next = exists
        ? prev.genreIds.filter((id) => id !== genreId)
        : [...prev.genreIds, genreId];
      return { ...prev, genreIds: next };
    });
    setErrors((prev) => ({ ...prev, genreIds: undefined }));
  }, []);

  const toggleLanguage = useCallback((langCode: string) => {
    const code = langCode.toLowerCase();
    setValues((prev) => {
      const exists = prev.availableLanguages.includes(code);
      const next = exists
        ? prev.availableLanguages.filter((c) => c !== code)
        : [...prev.availableLanguages, code];
      return { ...prev, availableLanguages: next };
    });
  }, []);

  const addProductionCompany = useCallback((company: CompanyChip) => {
    setValues((prev) => {
      if (prev.productionCompanies.some((c) => c._id === company._id)) {
        return prev;
      }
      return {
        ...prev,
        productionCompanies: [...prev.productionCompanies, company],
      };
    });
  }, []);

  const removeProductionCompany = useCallback((companyId: string) => {
    setValues((prev) => ({
      ...prev,
      productionCompanies: prev.productionCompanies.filter(
        (c) => c._id !== companyId
      ),
    }));
  }, []);

  const addCreditRow = useCallback((draft: Omit<CreditDraft, "localId">) => {
    const check = movieCreditBodySchema.safeParse({
      personId: draft.personId,
      department: draft.department,
      role: draft.role,
      characterName: draft.characterName || null,
      billingOrder: draft.billingOrder,
      isLead: draft.isLead,
    });
    if (!check.success) {
      toast.error(check.error.issues[0]?.message ?? "Invalid credit entry");
      return false;
    }
    setCredits((prev) => [
      ...prev,
      { ...draft, localId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` },
    ]);
    return true;
  }, []);

  const removeCreditRow = useCallback((localId: string) => {
    setCredits((prev) => prev.filter((c) => c.localId !== localId));
  }, []);

  const addReleaseRow = useCallback(
    async (draft: Omit<ReleaseDraft, "localId" | "_id">) => {
      const payload: MovieReleaseBodyInput = {
        countryId: draft.countryId,
        releaseType: draft.releaseType,
        releaseDate: draft.releaseDate ? (draft.releaseDate as unknown as Date) : null,
        releaseDatePrecision: draft.releaseDatePrecision ?? "EXACT",
        expectedReleaseWindow: draft.expectedReleaseWindow?.trim() || null,
        releaseStatus:
          draft.releaseStatus ||
          RELEASE_STATUSES_BY_TYPE[draft.releaseType][0],
        certification: draft.certification.trim() || null,
        distributorId: draft.distributorId || null,
        streamingPlatform: draft.streamingPlatform.trim() || null,
        notes: null,
      };

      const check = movieReleaseBodySchema.safeParse(payload);
      if (!check.success) {
        toast.error(check.error.issues[0]?.message ?? "Invalid release entry");
        return false;
      }

      if (movieId) {
        try {
          const created = await movieClient.addRelease(movieId, payload);
          setReleases((prev) => [...prev, mapReleaseToDraft(created)]);
          toast.success("Regional release added");
          return true;
        } catch (err) {
          const msg =
            err instanceof HttpClientError
              ? err.message
              : "Failed to add regional release";
          toast.error(msg);
          return false;
        }
      }

      const duplicate = releases.some(
        (r) =>
          r.countryId === draft.countryId && r.releaseType === draft.releaseType
      );
      if (duplicate) {
        toast.error(
          "A release for this country and release type is already queued"
        );
        return false;
      }

      setReleases((prev) => [
        ...prev,
        {
          ...draft,
          localId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        },
      ]);
      return true;
    },
    [movieId, releases]
  );

  const removeReleaseRow = useCallback(
    async (localId: string) => {
      const target = releases.find((r) => r.localId === localId);
      if (!target) return;

      if (movieId && target._id) {
        try {
          await movieClient.removeRelease(movieId, target._id);
          setReleases((prev) => prev.filter((r) => r.localId !== localId));
          toast.success("Regional release removed");
        } catch (err) {
          const msg =
            err instanceof HttpClientError
              ? err.message
              : "Failed to remove regional release";
          toast.error(msg);
        }
        return;
      }

      setReleases((prev) => prev.filter((r) => r.localId !== localId));
    },
    [movieId, releases]
  );

  const saveMovie = useCallback(
    async (targetStatus?: PublicationStatus) => {
      if (isSubmitting) return;

      const galleryUrls = values.galleryUrlsText
        .split(/\r?\n|,/)
        .map((s) => s.trim())
        .filter(Boolean);

      const rawPayload = {
        title: values.title.trim(),
        originalTitle: values.originalTitle.trim() || null,
        tagline: values.tagline.trim() || null,
        shortDescription: values.shortDescription.trim() || null,
        synopsis: values.synopsis.trim(),
        runtime: Number(values.runtime),
        originCountryId: values.originCountryId,
        filmIndustryId: values.filmIndustryId || null,
        originalLanguage: values.originalLanguage.trim().toLowerCase(),
        availableLanguages: values.availableLanguages,
        genreIds: values.genreIds,
        productionCompanyIds: values.productionCompanies.map((c) => c._id),
        productionType: values.productionType,
        posterUrl: values.posterUrl.trim() || null,
        bannerUrl: values.bannerUrl.trim() || null,
        galleryUrls,
        trailerUrl: values.trailerUrl.trim() || null,
        teaserUrl: values.teaserUrl.trim() || null,
        primaryReleaseDate: values.primaryReleaseDate || null,
        globalReleaseStatus: values.globalReleaseStatus,
        festivalBucketId: values.festivalBucketId || null,
        publicationStatus: targetStatus ?? movieMeta?.publicationStatus ?? "DRAFT",
        budget: (() => {
          const parsed = parseCompactAmount(values.budget);
          return parsed !== null && Number.isNaN(parsed) ? null : parsed;
        })(),
        grossCollection: (() => {
          const parsed = parseCompactAmount(values.grossCollection);
          return parsed !== null && Number.isNaN(parsed) ? null : parsed;
        })(),
        currency: values.currency.trim().toUpperCase() || "USD",
        boxOfficeVerdict: values.boxOfficeVerdict || null,
        seoTitle: values.seoTitle.trim() || null,
        seoDescription: values.seoDescription.trim() || null,
      };

      const parsed = movieSchema.safeParse(rawPayload);
      if (!parsed.success) {
        const nextErrors: MovieFormErrors = {};
        for (const issue of parsed.error.issues) {
          const key = issue.path[0] as keyof MovieFormValues | undefined;
          if (key && !nextErrors[key]) {
            nextErrors[key] = issue.message;
          }
        }
        setErrors(nextErrors);
        toast.error(parsed.error.issues[0]?.message ?? "Please check form fields");
        return;
      }

      setIsSubmitting(true);
      try {
        const creditPayloads: MovieCreditBodyInput[] = credits.map((c, idx) => ({
          personId: c.personId,
          department: c.department,
          role: c.role,
          characterName: c.characterName.trim() || null,
          billingOrder: idx,
          isLead: c.isLead,
        }));

        if (isEdit && movieId) {
          const { publicationStatus: _omit, ...patchPayload } = parsed.data;
          void _omit;
          let updated = await movieClient.update(movieId, patchPayload);

          if (targetStatus && targetStatus !== updated.publicationStatus) {
            updated = await movieClient.updateStatus(movieId, targetStatus);
          }

          await movieClient.replaceCredits(movieId, creditPayloads);
          setMovieMeta(updated);
          toast.success(
            targetStatus === "PUBLISHED"
              ? "Movie published and changes saved"
              : "Movie changes saved"
          );
        } else {
          const created = await movieClient.create(parsed.data);

          if (creditPayloads.length > 0) {
            await movieClient.replaceCredits(created._id, creditPayloads);
          }

          for (const rel of releases) {
            await movieClient.addRelease(created._id, {
              countryId: rel.countryId,
              releaseType: rel.releaseType,
              releaseDate: rel.releaseDate ? (rel.releaseDate as unknown as Date) : null,
              releaseDatePrecision: rel.releaseDatePrecision ?? "EXACT",
              expectedReleaseWindow: rel.expectedReleaseWindow?.trim() || null,
              releaseStatus: rel.releaseStatus,
              certification: rel.certification.trim() || null,
              distributorId: rel.distributorId || null,
              streamingPlatform: rel.streamingPlatform.trim() || null,
              notes: null,
            });
          }

          toast.success(
            parsed.data.publicationStatus === "PUBLISHED"
              ? "Movie created and published"
              : "Movie saved as draft"
          );
          router.push(ROUTES.ADMIN.MOVIE_EDIT(created._id));
        }
      } catch (err) {
        const msg =
          err instanceof HttpClientError ? err.message : "Failed to save movie";
        toast.error(msg);
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      isSubmitting,
      values,
      movieMeta?.publicationStatus,
      credits,
      releases,
      isEdit,
      movieId,
      router,
    ]
  );

  const changePublicationStatus = useCallback(
    async (status: PublicationStatus) => {
      if (!movieId || isSubmitting) return;
      setIsSubmitting(true);
      try {
        const updated = await movieClient.updateStatus(movieId, status);
        setMovieMeta(updated);
        toast.success(
          status === "ARCHIVED"
            ? "Movie archived"
            : status === "PUBLISHED"
              ? "Movie published"
              : "Movie restored to draft"
        );
      } catch (err) {
        const msg =
          err instanceof HttpClientError
            ? err.message
            : "Failed to update publication status";
        toast.error(msg);
      } finally {
        setIsSubmitting(false);
      }
    },
    [movieId, isSubmitting]
  );

  return {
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
  };
}
