"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function MoviesFilterBar({
  query,
  status,
  month,
  language,
  sort,
  monthOptions,
  languages,
}: {
  query: string;
  status: string;
  month: string;
  language: string;
  sort: string;
  monthOptions: { value: string; label: string }[];
  languages: readonly string[];
}) {
  const router = useRouter();
  const [searchText, setSearchText] = useState(query);

  function pushParams(overrides: {
    q?: string;
    status?: string;
    month?: string;
    language?: string;
    sort?: string;
  }) {
    const nextQ = overrides.q !== undefined ? overrides.q : searchText;
    const nextStatus = overrides.status !== undefined ? overrides.status : status;
    const nextMonth = overrides.month !== undefined ? overrides.month : month;
    const nextLanguage =
      overrides.language !== undefined ? overrides.language : language;
    const nextSort = overrides.sort !== undefined ? overrides.sort : sort;

    const params = new URLSearchParams();
    if (nextQ.trim()) params.set("q", nextQ.trim());
    if (nextStatus && nextStatus !== "all") params.set("status", nextStatus);
    if (nextMonth && nextMonth !== "all") params.set("month", nextMonth);
    if (nextLanguage && nextLanguage !== "all") params.set("language", nextLanguage);
    if (nextSort && nextSort !== "release-desc") params.set("sort", nextSort);

    const qs = params.toString();
    router.push(qs ? `/movies?${qs}` : "/movies");
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    pushParams({ q: searchText });
  }

  const hasActiveFilters =
    Boolean(query) ||
    status !== "all" ||
    month !== "all" ||
    language !== "all" ||
    sort !== "release-desc";

  return (
    <div className="space-y-3 rounded-2xl border border-neutral-200/80 bg-white/80 p-4 shadow-sm">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <Input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search movie, actor, director, studio..."
              className="bg-white pl-9 focus-visible:ring-indigo-500"
            />
          </div>
          <Button type="submit" variant="secondary" className="shrink-0">
            Search
          </Button>
        </form>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <Select
            value={status}
            onValueChange={(value) => pushParams({ status: value })}
          >
            <SelectTrigger className="w-full bg-white sm:w-40" aria-label="Filter by status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="now-showing">Now Showing (5d)</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="released">Already Released</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={month}
            onValueChange={(value) => pushParams({ month: value })}
          >
            <SelectTrigger className="w-full bg-white sm:w-44" aria-label="Filter by month">
              <SelectValue placeholder="Month" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All months</SelectItem>
              {monthOptions.map((m) => (
                <SelectItem key={m.value} value={m.value}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={language}
            onValueChange={(value) => pushParams({ language: value })}
          >
            <SelectTrigger className="w-full bg-white sm:w-36" aria-label="Filter by language">
              <SelectValue placeholder="Language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All languages</SelectItem>
              {languages.map((lang) => (
                <SelectItem key={lang} value={lang}>
                  {lang}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sort} onValueChange={(value) => pushParams({ sort: value })}>
            <SelectTrigger className="col-span-2 w-full bg-white sm:w-44" aria-label="Sort movies">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="release-desc">Newest release</SelectItem>
              <SelectItem value="release-asc">Oldest release</SelectItem>
              <SelectItem value="revenue-desc">Highest revenue</SelectItem>
              <SelectItem value="target-desc">Highest target</SelectItem>
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchText("");
                router.push("/movies");
              }}
              className="col-span-2 text-neutral-500 hover:text-neutral-900 sm:col-span-1"
            >
              <X className="mr-1 h-3.5 w-3.5" />
              Reset
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
