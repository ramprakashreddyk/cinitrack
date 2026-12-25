import { notFound } from "next/navigation";
import { getProductionHouseProfile } from "@/lib/movies";
import { isLoggedIn } from "@/lib/session";
import { parsePageParam, parseStringParam } from "@/lib/pagination";
import { FilmographyBrowser } from "@/components/filmography-browser";

export default async function StudioFilmographyPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, resolvedSearch, loggedIn] = await Promise.all([
    params,
    searchParams,
    isLoggedIn(),
  ]);

  const profile = await getProductionHouseProfile(id);
  if (!profile) {
    notFound();
  }

  const verdictFilter = parseStringParam(resolvedSearch.verdict) || "all";
  const page = parsePageParam(resolvedSearch.page);

  return (
    <FilmographyBrowser
      profile={profile}
      kindLabel="Production House Slate"
      backHref="/movies"
      backLabel="All Movies"
      basePath={`/studios/${id}`}
      verdictFilter={verdictFilter}
      page={page}
      loggedIn={loggedIn}
    />
  );
}
