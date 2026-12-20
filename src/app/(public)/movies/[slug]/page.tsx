import type { Metadata } from "next";
import { getMovieDetailsBySlug } from "@/services/movie-details.service";
import { MovieDetailsView } from "@/components/movies/movie-details-view";

// Every slug resolves a fresh MongoDB lookup; this route can never be part of
// the static prerendered shell, so it opts out of Cache Components' static
// shell validation instead of failing the production build.
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { movie } = await getMovieDetailsBySlug(slug, false);
    const title = movie.seoTitle || `${movie.title} — CineTrack`;
    const description =
      movie.seoDescription ||
      movie.shortDescription ||
      movie.synopsis.slice(0, 160);
    const image = movie.bannerUrl || movie.posterUrl;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        images: image ? [{ url: image }] : undefined,
      },
    };
  } catch {
    return {
      title: "Movie Details — CineTrack",
      description: "Explore movie details, credits, and regional releases.",
    };
  }
}

export default async function MovieDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <MovieDetailsView slug={slug} />;
}
