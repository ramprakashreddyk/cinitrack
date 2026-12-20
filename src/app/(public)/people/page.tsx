import { Suspense } from "react";
import { PeopleDirectoryView } from "@/components/people/people-directory-view";

export const metadata = {
  title: "Directors & Stars — CineTrack",
  description:
    "Explore filmographies, box office hit rates, and career track records for directors and stars.",
};

export default function PeopleDirectoryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <PeopleDirectoryView />
    </Suspense>
  );
}
