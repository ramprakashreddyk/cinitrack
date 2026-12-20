import { PersonProfileView } from "@/components/people/person-profile-view";

// Dynamic [id] segment with no generateStaticParams; always renders per-request.
export const instant = false;

export const metadata = {
  title: "Talent Profile — CineTrack",
  description: "Explore filmography, biography, and credits on CineTrack.",
};

export default async function PersonProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PersonProfileView personId={id} />;
}
