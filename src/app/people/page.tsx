import { getPaginatedPeople } from "@/lib/people";
import { parsePageParam, parseStringParam } from "@/lib/pagination";
import {
  addPersonAction,
  deletePersonAction,
  renamePersonAction,
} from "@/app/actions";
import { EntityManager } from "@/components/entity-manager";

export default async function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const page = parsePageParam(resolved.page);
  const query = parseStringParam(resolved.q);
  const result = await getPaginatedPeople({ page, limit: 18, query });

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-xl font-bold sm:text-2xl">People ({result.total})</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Actors, actresses and directors. Add someone once here, then pick them on any
          movie — no duplicate names.
        </p>
      </div>
      <EntityManager
        label="people"
        fieldLabel="Person name"
        items={result.items}
        addAction={addPersonAction}
        deleteAction={deletePersonAction}
        renameAction={renamePersonAction}
        basePath="/people"
        detailBasePath="/people"
        query={query}
        page={result.page}
        total={result.total}
        limit={result.limit}
        totalPages={result.totalPages}
      />
    </div>
  );
}
