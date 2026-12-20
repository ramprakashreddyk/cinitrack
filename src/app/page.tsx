import { Suspense } from "react";
import { PublicHomepage } from "@/components/home/public-homepage";

export const metadata = {
  title: "CineTrack — Global Cinema Discovery",
  description:
    "Explore movies from every country, language, and film industry worldwide.",
};

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <PublicHomepage />
    </Suspense>
  );
}
