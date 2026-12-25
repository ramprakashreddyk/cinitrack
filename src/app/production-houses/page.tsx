import { getPaginatedProductionHouses } from "@/lib/production-houses";
import { parsePageParam, parseStringParam } from "@/lib/pagination";
import {
  addProductionHouseAction,
  deleteProductionHouseAction,
  renameProductionHouseAction,
} from "@/app/actions";
import { EntityManager } from "@/components/entity-manager";

export default async function ProductionHousesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  const page = parsePageParam(resolved.page);
  const query = parseStringParam(resolved.q);
  const result = await getPaginatedProductionHouses({ page, limit: 18, query });

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-xl font-bold sm:text-2xl">
          Production Houses ({result.total})
        </h1>
        <p className="mt-1 text-sm text-neutral-500">
          Add a studio once here, then pick it on any movie — no duplicate names.
        </p>
      </div>
      <EntityManager
        label="production houses"
        fieldLabel="Production house name"
        items={result.items}
        addAction={addProductionHouseAction}
        deleteAction={deleteProductionHouseAction}
        renameAction={renameProductionHouseAction}
        basePath="/production-houses"
        detailBasePath="/studios"
        query={query}
        page={result.page}
        total={result.total}
        limit={result.limit}
        totalPages={result.totalPages}
      />
    </div>
  );
}
