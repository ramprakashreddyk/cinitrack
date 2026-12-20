"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  personDetailsClient,
  type PersonFilmographyPayload,
  type PersonVerdictStats,
} from "@/services/client/person-details.client";
import { HttpClientError } from "@/lib/http/client";
import type { BoxOfficeVerdict } from "@/types";

export type VerdictFilter = "ALL" | BoxOfficeVerdict;

export type FilmographyTab =
  | "ALL"
  | "DIRECTING"
  | "MUSIC"
  | "ACTING"
  | "WRITING"
  | "PRODUCTION"
  | "CREW";

export function usePersonProfile(personId: string) {
  const [data, setData] = useState<PersonFilmographyPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<FilmographyTab>("ALL");
  const [verdictFilter, setVerdictFilter] = useState<VerdictFilter>("ALL");
  const [bioExpanded, setBioExpanded] = useState(false);

  const load = useCallback(
    async (cancelledRef?: { current: boolean }) => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await personDetailsClient.getFilmography(personId);
        if (cancelledRef?.current) return;
        setData(res);
      } catch (err) {
        if (cancelledRef?.current) return;
        setError(
          err instanceof HttpClientError
            ? err.message
            : "Failed to load person profile"
        );
      } finally {
        if (!cancelledRef?.current) setIsLoading(false);
      }
    },
    [personId]
  );

  useEffect(() => {
    const cancelledRef = { current: false };
    load(cancelledRef);
    return () => {
      cancelledRef.current = true;
    };
  }, [load]);

  const displayedCredits = useMemo(() => {
    if (!data) return [];
    let list = data.credits;
    switch (activeTab) {
      case "DIRECTING":
        list = data.grouped.directing;
        break;
      case "MUSIC":
        list = data.grouped.music;
        break;
      case "ACTING":
        list = data.grouped.acting;
        break;
      case "WRITING":
        list = data.grouped.writing;
        break;
      case "PRODUCTION":
        list = data.grouped.production;
        break;
      case "CREW":
        list = data.grouped.crew;
        break;
      case "ALL":
      default: {
        // Merge multiple credits for the same movie (e.g. Acted + Directed) into one card
        const mergedMap = new Map<string, typeof data.credits[number]>();
        for (const item of data.credits) {
          const mid = String(item.movie._id);
          const existing = mergedMap.get(mid);
          if (!existing) {
            mergedMap.set(mid, { ...item });
          } else {
            const roleLabel = item.characterName
              ? `${item.role} (${item.characterName})`
              : item.role;
            const prevLabel = existing.characterName
              ? `${existing.role} (${existing.characterName})`
              : existing.role;
            if (!prevLabel.includes(roleLabel)) {
              existing.role = `${prevLabel} · ${roleLabel}`;
              existing.characterName = null;
            }
          }
        }
        list = Array.from(mergedMap.values());
        break;
      }
    }
    if (verdictFilter !== "ALL") {
      list = list.filter(
        (item) => item.movie.boxOfficeVerdict === verdictFilter
      );
    }
    return list;
  }, [data, activeTab, verdictFilter]);

  const emptyVerdictStats: PersonVerdictStats = {
    BLOCKBUSTER: 0,
    SUPER_HIT: 0,
    HIT: 0,
    AVERAGE: 0,
    FLOP: 0,
    UNRATED: 0,
    successRate: null,
    hitStreak: 0,
  };

  return {
    person: data?.person ?? null,
    credits: data?.credits ?? [],
    grouped: data?.grouped ?? null,
    stats: data?.stats ?? { totalCredits: 0, totalMovies: 0, industries: [] },
    verdictStats: data?.verdictStats ?? emptyVerdictStats,
    collaborators: data?.collaborators ?? [],
    displayedCredits,
    activeTab,
    setActiveTab,
    verdictFilter,
    setVerdictFilter,
    bioExpanded,
    setBioExpanded,
    isLoading,
    error,
    reload: () => load(),
  };
}
