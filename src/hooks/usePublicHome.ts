"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { publicHomeClient } from "@/services/client/public-home.client";
import { announcementClient } from "@/services/client/announcement.client";
import {
  releaseBucketClient,
  type ReleaseBucketRecord,
} from "@/services/client/release-bucket.client";
import { getEffectiveReleaseBucket } from "@/lib/release-bucket";
import type { BannerRecord } from "@/services/client/banner.client";
import type { MovieRecord } from "@/services/client/movie.client";
import type {
  AllMasterDataPayload,
  MasterDataRecord,
} from "@/services/client/master-data.client";

type CountryRecord = AllMasterDataPayload["countries"][number];
import type { AnnouncementRecord } from "@/services/client/announcement.client";
import { HttpClientError } from "@/lib/http/client";

export function usePublicHome() {
  const [banners, setBanners] = useState<BannerRecord[]>([]);
  const [movies, setMovies] = useState<MovieRecord[]>([]);
  const [countries, setCountries] = useState<CountryRecord[]>([]);
  const [genres, setGenres] = useState<MasterDataRecord[]>([]);
  const [industries, setIndustries] = useState<MasterDataRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [releaseBuckets, setReleaseBuckets] = useState<ReleaseBucketRecord[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (cancelledRef?: { current: boolean }) => {
    setIsLoading(true);
    setError(null);
    try {
      const [
        activeBanners,
        publishedMovies,
        taxonomy,
        latestAnnouncements,
        activeBuckets,
      ] = await Promise.all([
        publicHomeClient.getActiveBanners().catch(() => [] as BannerRecord[]),
        publicHomeClient.getPublishedMovies(50),
        publicHomeClient.getTaxonomy().catch(() => ({
          countries: [],
          filmIndustries: [],
          genres: [],
          languages: [],
          certifications: [],
          productionTypes: [],
        })),
        announcementClient.getLatest(8).catch(() => [] as AnnouncementRecord[]),
        releaseBucketClient.list(true).catch(() => [] as ReleaseBucketRecord[]),
      ]);
      if (cancelledRef?.current) return;
      setBanners(activeBanners);
      setMovies(publishedMovies);
      setCountries(taxonomy.countries ?? []);
      setGenres(taxonomy.genres);
      setIndustries(taxonomy.filmIndustries);
      setAnnouncements(latestAnnouncements);
      setReleaseBuckets(activeBuckets);
    } catch (err) {
      if (cancelledRef?.current) return;
      setError(
        err instanceof HttpClientError
          ? err.message
          : "Failed to load homepage"
      );
    } finally {
      if (!cancelledRef?.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const cancelledRef = { current: false };
    load(cancelledRef);
    return () => {
      cancelledRef.current = true;
    };
  }, [load]);

  const industryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const ind of industries) {
      map.set(ind._id, ind.name);
    }
    return map;
  }, [industries]);

  const indiaCountryId = useMemo(() => {
    const found = countries.find(
      (c) => c.code?.toUpperCase() === "IN" || c.name?.toLowerCase() === "india"
    );
    return found?._id;
  }, [countries]);

  const upcoming = useMemo(() => {
    const now = new Date();
    return movies
      .filter(
        (m) =>
          getEffectiveReleaseBucket(
            m.primaryReleaseDate,
            m.globalReleaseStatus,
            now
          ) === "UPCOMING"
      )
      .sort(
        (a, b) =>
          new Date(a.primaryReleaseDate).getTime() -
          new Date(b.primaryReleaseDate).getTime()
      );
  }, [movies]);

  const nowShowing = useMemo(() => {
    const now = new Date();
    return movies
      .filter(
        (m) =>
          getEffectiveReleaseBucket(
            m.primaryReleaseDate,
            m.globalReleaseStatus,
            now
          ) === "NOW_SHOWING"
      )
      .sort(
        (a, b) =>
          new Date(b.primaryReleaseDate).getTime() -
          new Date(a.primaryReleaseDate).getTime()
      );
  }, [movies]);

  const recentlyReleased = useMemo(() => {
    const now = new Date();
    return movies
      .filter(
        (m) =>
          getEffectiveReleaseBucket(
            m.primaryReleaseDate,
            m.globalReleaseStatus,
            now
          ) === "RECENTLY_RELEASED"
      )
      .sort(
        (a, b) =>
          new Date(b.primaryReleaseDate).getTime() -
          new Date(a.primaryReleaseDate).getTime()
      );
  }, [movies]);

  const oldMovies = useMemo(() => {
    const now = new Date();
    return movies
      .filter(
        (m) =>
          getEffectiveReleaseBucket(
            m.primaryReleaseDate,
            m.globalReleaseStatus,
            now
          ) === "OLD"
      )
      .sort(
        (a, b) =>
          new Date(b.primaryReleaseDate).getTime() -
          new Date(a.primaryReleaseDate).getTime()
      );
  }, [movies]);

  const topRated = useMemo(
    () =>
      [...movies].sort((a, b) => {
        const diff = (b.averageRating ?? 0) - (a.averageRating ?? 0);
        if (diff !== 0) return diff;
        return (b.ratingCount ?? 0) - (a.ratingCount ?? 0);
      }),
    [movies]
  );

  const recentMovies = useMemo(
    () =>
      [...movies].sort(
        (a, b) =>
          new Date(b.primaryReleaseDate).getTime() -
          new Date(a.primaryReleaseDate).getTime()
      ),
    [movies]
  );

  const popularMovies = useMemo(
    () =>
      [...movies].sort((a, b) => {
        const countDiff = (b.ratingCount ?? 0) - (a.ratingCount ?? 0);
        if (countDiff !== 0) return countDiff;
        return (b.averageRating ?? 0) - (a.averageRating ?? 0);
      }),
    [movies]
  );

  return {
    banners,
    movies,
    nowShowing,
    recentlyReleased,
    upcoming,
    oldMovies,
    topRated,
    recentMovies,
    popularMovies,
    genres,
    industries,
    industryMap,
    indiaCountryId,
    announcements,
    releaseBuckets,
    isLoading,
    error,
    reload: () => load(),
  };
}
