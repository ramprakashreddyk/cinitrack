import type { Metadata } from "next";
import { PeopleManager } from "@/components/admin/people/people-manager";

export const metadata: Metadata = {
  title: "People & Talent Directory — CineTrack Studio",
  description:
    "Manage reusable cast and crew profiles with duplicate prevention.",
};

export default function PeoplePage() {
  return <PeopleManager />;
}
