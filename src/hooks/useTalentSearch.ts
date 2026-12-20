"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { personClient, type PersonRecord } from "@/services/client/person.client";
import { useDebounce } from "@/hooks/use-debounce";

const PAGE_SIZE = 15;

export function useTalentSearch(enabled: boolean = true) {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 250);
  const [results, setResults] = useState<PersonRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const pageRef = useRef(1);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    setLoading(true);
    pageRef.current = 1;

    personClient
      .searchPaged(debouncedQuery, 1, PAGE_SIZE)
      .then(({ items, hasMore: more }) => {
        if (!active) return;
        setResults(items);
        setHasMore(more);
      })
      .catch(() => {
        if (active) {
          setResults([]);
          setHasMore(false);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedQuery, enabled]);

  const loadMore = useCallback(() => {
    if (loading || loadingMore || !hasMore) return;
    const nextPage = pageRef.current + 1;
    setLoadingMore(true);
    personClient
      .searchPaged(debouncedQuery, nextPage, PAGE_SIZE)
      .then(({ items, hasMore: more }) => {
        pageRef.current = nextPage;
        setResults((prev) => [...prev, ...items]);
        setHasMore(more);
      })
      .catch(() => {
        setHasMore(false);
      })
      .finally(() => {
        setLoadingMore(false);
      });
  }, [debouncedQuery, loading, loadingMore, hasMore]);

  return { query, setQuery, results, loading, loadingMore, hasMore, loadMore };
}
