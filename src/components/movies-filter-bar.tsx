"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  const [mobileOpen, setMobileOpen] = useState(false);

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

  const activeFilterCount =
    (status !== "all" ? 1 : 0) +
    (month !== "all" ? 1 : 0) +
    (language !== "all" ? 1 : 0) +
    (sort !== "release-desc" ? 1 : 0);

  const hasActiveFilters = Boolean(query) || activeFilterCount > 0;

  return (
    <div className="rounded-2xl border border-white/15 bg-white/4 p-3 backdrop-blur-xl sm:p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex flex-1 items-center gap-2">
          <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
              <Input
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search movie, actor, director..."
                className="border-white/15 bg-white/5 pl-9 text-white placeholder:text-neutral-400 focus-visible:ring-indigo-500"
              />
            </div>
            <Button type="submit" variant="secondary" className="shrink-0">
              Search
            </Button>
          </form>

          {/* Mobile Filter Popup Trigger */}
          <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
            <DialogTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-10 shrink-0 rounded-xl px-3 md:hidden"
              >
                <SlidersHorizontal className="mr-1.5 h-4 w-4" />
                Filters
                {activeFilterCount > 0 && (
                  <Badge className="ml-1.5 h-5 min-w-5 rounded-full bg-indigo-600 px-1.5 text-[11px] text-white">
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-sm">
              <DialogHeader>
                <DialogTitle>Filter &amp; Sort Movies</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <Select
                    value={status}
                    onValueChange={(value) => pushParams({ status: value })}
                  >
                    <SelectTrigger className="w-full border-white/15 bg-white/5 text-white">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All statuses</SelectItem>
                      <SelectItem value="now-showing">Now Showing (20d)</SelectItem>
                      <SelectItem value="upcoming">Upcoming</SelectItem>
                      <SelectItem value="ott">On OTT (Streaming)</SelectItem>
                      <SelectItem value="released">Already Released</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label>Month</Label>
                  <Select
                    value={month}
                    onValueChange={(value) => pushParams({ month: value })}
                  >
                    <SelectTrigger className="w-full border-white/15 bg-white/5 text-white">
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
                </div>

                <div className="space-y-1.5">
                  <Label>Language</Label>
                  <Select
                    value={language}
                    onValueChange={(value) => pushParams({ language: value })}
                  >
                    <SelectTrigger className="w-full border-white/15 bg-white/5 text-white">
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
                </div>

                <div className="space-y-1.5">
                  <Label>Sort by</Label>
                  <Select
                    value={sort}
                    onValueChange={(value) => pushParams({ sort: value })}
                  >
                    <SelectTrigger className="w-full border-white/15 bg-white/5 text-white">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="release-desc">Newest release</SelectItem>
                      <SelectItem value="release-asc">Oldest release</SelectItem>
                      <SelectItem value="revenue-desc">Highest revenue</SelectItem>
                      <SelectItem value="target-desc">Highest target</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter className="flex-row justify-between gap-2 sm:justify-between">
                {hasActiveFilters ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSearchText("");
                      setMobileOpen(false);
                      router.push("/movies");
                    }}
                  >
                    <X className="mr-1 h-3.5 w-3.5" />
                    Reset all
                  </Button>
                ) : (
                  <span />
                )}
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setMobileOpen(false)}
                  className="bg-indigo-600 text-white hover:bg-indigo-500"
                >
                  Done
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Desktop Inline Filters */}
        <div className="hidden flex-wrap items-center gap-2 md:flex">
          <Select
            value={status}
            onValueChange={(value) => pushParams({ status: value })}
          >
            <SelectTrigger className="w-40 border-white/15 bg-white/5 text-white" aria-label="Filter by status">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="now-showing">Now Showing (20d)</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="ott">On OTT (Streaming)</SelectItem>
              <SelectItem value="released">Already Released</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={month}
            onValueChange={(value) => pushParams({ month: value })}
          >
            <SelectTrigger className="w-44 border-white/15 bg-white/5 text-white" aria-label="Filter by month">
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
            <SelectTrigger className="w-36 border-white/15 bg-white/5 text-white" aria-label="Filter by language">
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
            <SelectTrigger className="w-44 border-white/15 bg-white/5 text-white" aria-label="Sort movies">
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
              className="text-neutral-400 hover:bg-white/10 hover:text-white"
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
