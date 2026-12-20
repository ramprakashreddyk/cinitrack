import { Suspense } from "react";
import { MovieDiscovery } from "@/components/movies/movie-discovery";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Discover Cinema — CineTrack",
  description:
    "Search and filter global movies by release status, genre, country, language, talent, and production house.",
};

export default function MoviesCatalogPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl space-y-5 px-5 pt-20">
          <Skeleton className="h-44 w-full rounded-3xl" />
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <Skeleton key={i} className="aspect-[2/3] w-full rounded-2xl" />
            ))}
          </div>
        </div>
      }
    >
      <MovieDiscovery />
    </Suspense>
  );
}
