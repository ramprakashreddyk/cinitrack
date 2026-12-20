import type { Metadata } from "next";
import { CompaniesManager } from "@/components/admin/companies/companies-manager";

export const metadata: Metadata = {
  title: "Companies Directory — CineTrack Studio",
  description:
    "Manage production, distribution, and dual-role film studios.",
};

export default function CompaniesPage() {
  return <CompaniesManager />;
}
