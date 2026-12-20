"use client";

import { useState, useEffect, useCallback } from "react";
import {
  bannerClient,
  type BannerRecord,
} from "@/services/client/banner.client";
import { movieClient, type MovieRecord } from "@/services/client/movie.client";
import { HttpClientError } from "@/lib/http/client";
import { bannerSchema } from "@/lib/validations";
import { toast } from "@/components/ui/toaster";

export interface BannerFormValues {
  title: string;
  subtitle: string;
  desktopImageUrl: string;
  mobileImageUrl: string;
  movieId: string;
  ctaLabel: string;
  ctaLink: string;
  displayOrder: string;
  isActive: boolean;
  startDate: string;
  endDate: string;
}

export type BannerFormErrors = Partial<Record<keyof BannerFormValues, string>>;

const INITIAL_VALUES: BannerFormValues = {
  title: "",
  subtitle: "",
  desktopImageUrl: "",
  mobileImageUrl: "",
  movieId: "",
  ctaLabel: "",
  ctaLink: "",
  displayOrder: "0",
  isActive: true,
  startDate: "",
  endDate: "",
};

function toDateInput(iso: string | null | undefined): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

function getMovieId(ref: BannerRecord["movieId"]): string {
  if (!ref) return "";
  return typeof ref === "string" ? ref : ref._id;
}

export function useBanners() {
  const [banners, setBanners] = useState<BannerRecord[]>([]);
  const [movies, setMovies] = useState<MovieRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<BannerFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<BannerFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<BannerRecord | null>(null);

  const loadData = useCallback(async (cancelledRef?: { current: boolean }) => {
    setIsLoading(true);
    setError(null);
    try {
      const [bannerList, movieList] = await Promise.all([
        bannerClient.listAll(),
        movieClient.listAll(),
      ]);
      if (cancelledRef?.current) return;
      setBanners(bannerList);
      setMovies(movieList);
    } catch (err) {
      if (cancelledRef?.current) return;
      const msg =
        err instanceof HttpClientError ? err.message : "Failed to load banners";
      setError(msg);
      toast.error(msg);
    } finally {
      if (!cancelledRef?.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const cancelledRef = { current: false };
    loadData(cancelledRef);
    return () => {
      cancelledRef.current = true;
    };
  }, [loadData]);

  const openCreateModal = useCallback(() => {
    setEditingId(null);
    setValues({
      ...INITIAL_VALUES,
      displayOrder: String(banners.length),
    });
    setErrors({});
    setModalOpen(true);
  }, [banners.length]);

  const openEditModal = useCallback((banner: BannerRecord) => {
    setEditingId(banner._id);
    setValues({
      title: banner.title ?? "",
      subtitle: banner.subtitle ?? "",
      desktopImageUrl: banner.desktopImageUrl ?? "",
      mobileImageUrl: banner.mobileImageUrl ?? "",
      movieId: getMovieId(banner.movieId),
      ctaLabel: banner.ctaLabel ?? "",
      ctaLink: banner.ctaLink ?? "",
      displayOrder: String(banner.displayOrder ?? 0),
      isActive: Boolean(banner.isActive),
      startDate: toDateInput(banner.startDate),
      endDate: toDateInput(banner.endDate),
    });
    setErrors({});
    setModalOpen(true);
  }, []);

  const setField = useCallback(
    <K extends keyof BannerFormValues>(field: K, val: BannerFormValues[K]) => {
      setValues((prev) => ({ ...prev, [field]: val }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    },
    []
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (isSubmitting) return;

      const rawPayload = {
        title: values.title.trim(),
        subtitle: values.subtitle.trim() || null,
        desktopImageUrl: values.desktopImageUrl.trim(),
        mobileImageUrl: values.mobileImageUrl.trim() || null,
        movieId: values.movieId || null,
        ctaLabel: values.ctaLabel.trim() || null,
        ctaLink: values.ctaLink.trim() || null,
        displayOrder: Number(values.displayOrder || 0),
        isActive: values.isActive,
        startDate: values.startDate ? new Date(values.startDate) : null,
        endDate: values.endDate ? new Date(values.endDate) : null,
      };

      const parsed = bannerSchema.safeParse(rawPayload);
      if (!parsed.success) {
        const nextErrors: BannerFormErrors = {};
        for (const issue of parsed.error.issues) {
          const key = issue.path[0] as keyof BannerFormValues | undefined;
          if (key && !nextErrors[key]) {
            nextErrors[key] = issue.message;
          }
        }
        setErrors(nextErrors);
        toast.error(parsed.error.issues[0]?.message ?? "Please check banner fields");
        return;
      }

      if (
        parsed.data.startDate &&
        parsed.data.endDate &&
        parsed.data.startDate.getTime() > parsed.data.endDate.getTime()
      ) {
        setErrors({ endDate: "End date must be on or after start date" });
        toast.error("End date must be on or after start date");
        return;
      }

      setIsSubmitting(true);
      try {
        if (editingId) {
          const updated = await bannerClient.update(editingId, parsed.data);
          setBanners((prev) =>
            prev
              .map((b) => (b._id === editingId ? updated : b))
              .sort((a, b) => a.displayOrder - b.displayOrder)
          );
          toast.success("Banner updated");
        } else {
          const created = await bannerClient.create(parsed.data);
          setBanners((prev) =>
            [...prev, created].sort((a, b) => a.displayOrder - b.displayOrder)
          );
          toast.success("Banner created");
        }
        setModalOpen(false);
      } catch (err) {
        const msg =
          err instanceof HttpClientError ? err.message : "Failed to save banner";
        toast.error(msg);
      } finally {
        setIsSubmitting(false);
      }
    },
    [isSubmitting, values, editingId]
  );

  const toggleActive = useCallback(async (banner: BannerRecord) => {
    setBusyId(banner._id);
    try {
      const updated = await bannerClient.update(banner._id, {
        isActive: !banner.isActive,
      });
      setBanners((prev) =>
        prev.map((b) => (b._id === banner._id ? updated : b))
      );
      toast.success(
        updated.isActive ? "Banner activated" : "Banner disabled"
      );
    } catch (err) {
      const msg =
        err instanceof HttpClientError
          ? err.message
          : "Failed to update banner status";
      toast.error(msg);
    } finally {
      setBusyId(null);
    }
  }, []);

  const moveBanner = useCallback(
    async (index: number, direction: -1 | 1) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= banners.length) return;

      const reordered = [...banners];
      const [moved] = reordered.splice(index, 1);
      reordered.splice(targetIndex, 0, moved);

      setBanners(
        reordered.map((b, idx) => ({ ...b, displayOrder: idx }))
      );

      try {
        const saved = await bannerClient.reorder(reordered.map((b) => b._id));
        setBanners(saved);
        toast.success("Display order updated");
      } catch (err) {
        const msg =
          err instanceof HttpClientError
            ? err.message
            : "Failed to reorder banners";
        toast.error(msg);
        loadData();
      }
    },
    [banners, loadData]
  );

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    const id = deleteTarget._id;
    setBusyId(id);
    try {
      await bannerClient.remove(id);
      setBanners((prev) => prev.filter((b) => b._id !== id));
      setDeleteTarget(null);
      toast.success("Banner deleted");
    } catch (err) {
      const msg =
        err instanceof HttpClientError ? err.message : "Failed to delete banner";
      toast.error(msg);
    } finally {
      setBusyId(null);
    }
  }, [deleteTarget]);

  return {
    banners,
    movies,
    isLoading,
    error,
    busyId,
    modalOpen,
    setModalOpen,
    editingId,
    values,
    errors,
    isSubmitting,
    deleteTarget,
    setDeleteTarget,
    openCreateModal,
    openEditModal,
    setField,
    handleSubmit,
    toggleActive,
    moveBanner,
    confirmDelete,
    reload: () => loadData(),
  };
}
