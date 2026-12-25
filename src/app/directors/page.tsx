import Link from "next/link";
import { Clapperboard } from "lucide-react";
import { getAllDirectorsSummary } from "@/lib/movies";
import { formatCrore } from "@/lib/format";
import { paginateArray, parsePageParam, parseStringParam } from "@/lib/pagination";
import { PaginationControls } from "@/components/pagination-controls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const DIRECTORS_PER_PAGE = 18;

export default async function DirectorsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const query = parseStringParam(resolved.q);
  const page = parsePageParam(resolved.page);

  const directors = await getAllDirectorsSummary();
  const normalizedQuery = query.toLowerCase();
  const filtered = normalizedQuery
    ? directors.filter((d) => d.name.toLowerCase().includes(normalizedQuery))
    : directors;

  const paged = paginateArray(filtered, page, DIRECTORS_PER_PAGE);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
          <Clapperboard className="h-6 w-6 text-indigo-600" />
          Directors &amp; Filmographies ({filtered.length})
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Explore each director&apos;s complete filmography, hit rate, and upcoming
          releases.
        </p>
      </div>

      <form action="/directors" method="get" className="flex max-w-md gap-2">
        <Input
          name="q"
          defaultValue={query}
          placeholder="Search director name..."
          className="bg-white focus-visible:ring-indigo-500"
        />
        <Button type="submit" variant="secondary">
          Search
        </Button>
        {query && (
          <Button asChild variant="ghost">
            <Link href="/directors">Clear</Link>
          </Button>
        )}
      </form>

      {paged.total === 0 ? (
        <p className="rounded-2xl border border-dashed border-neutral-300 bg-white/50 p-8 text-center text-sm text-neutral-500">
          No directors found. Assign a director to any movie to see their filmography
          here.
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {paged.items.map((director) => (
              <Link key={director.id} href={`/directors/${director.id}`}>
                <Card className="h-full transition-all hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md">
                  <CardContent className="flex h-full flex-col justify-between gap-3 p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="truncate text-lg font-semibold text-neutral-900">
                        {director.name}
                      </h2>
                      {director.hitRatePercent != null && (
                        <Badge
                          variant="outline"
                          className="shrink-0 border-emerald-200 bg-emerald-50 text-xs text-emerald-700"
                        >
                          {director.hitRatePercent}% Hits
                        </Badge>
                      )}
                    </div>

                    <div className="space-y-1 text-sm text-neutral-500">
                      <p>
                        <span className="font-semibold text-neutral-800">
                          {director.totalMovies}
                        </span>{" "}
                        {director.totalMovies === 1 ? "movie" : "movies"} tracked
                      </p>
                      {director.totalBoxOffice > 0 && (
                        <p>
                          Total Box Office:{" "}
                          <span className="font-semibold text-emerald-700">
                            {formatCrore(director.totalBoxOffice)}
                          </span>
                        </p>
                      )}
                      {director.upcomingTitles.length > 0 && (
                        <p className="truncate text-xs text-amber-700">
                          Upcoming: {director.upcomingTitles.join(", ")}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          <PaginationControls
            basePath="/directors"
            page={paged.page}
            totalPages={paged.totalPages}
            total={paged.total}
            limit={paged.limit}
            searchParams={query ? { q: query } : {}}
          />
        </>
      )}
    </div>
  );
}
