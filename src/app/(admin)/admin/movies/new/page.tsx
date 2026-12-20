import { MovieEditor } from "@/components/admin/movies/movie-editor";

export const metadata = {
  title: "Add Movie — CineTrack Studio",
};

export default function NewMoviePage() {
  return <MovieEditor key="new" />;
}
