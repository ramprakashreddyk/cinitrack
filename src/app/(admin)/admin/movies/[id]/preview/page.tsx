import { MoviePreview } from "@/components/admin/movies/movie-preview";

export const metadata = {
  title: "Draft Movie Preview — CineTrack Studio",
};

export default async function AdminMoviePreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MoviePreview movieId={id} />;
}
