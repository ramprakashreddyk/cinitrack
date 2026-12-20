import { MovieEditor } from "@/components/admin/movies/movie-editor";

export const metadata = {
  title: "Edit Movie — CineTrack Studio",
};

export default async function EditMoviePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <MovieEditor key={id} movieId={id} />;
}
