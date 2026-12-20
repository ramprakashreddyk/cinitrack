import { WatchlistView } from "@/components/movies/watchlist-view";

export const metadata = {
  title: "My Watchlist — CineTrack",
  description: "Track films you plan to watch and mark what you've seen.",
};

export default function WatchlistPage() {
  return <WatchlistView />;
}
