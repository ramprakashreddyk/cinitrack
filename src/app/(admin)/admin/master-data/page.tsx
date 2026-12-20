import type { Metadata } from "next";
import { MasterDataManager } from "@/components/admin/master-data/master-data-manager";

export const metadata: Metadata = {
  title: "Master Data Management — CineTrack Studio",
  description:
    "Manage global Countries, Film Industries, Genres, Languages, Certifications, and Production Types.",
};

export default function MasterDataPage() {
  return <MasterDataManager />;
}
