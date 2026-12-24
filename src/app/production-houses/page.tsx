import { getAllProductionHouses } from "@/lib/production-houses";
import { addProductionHouseAction, deleteProductionHouseAction } from "@/app/actions";
import { EntityManager } from "@/components/entity-manager";

export default async function ProductionHousesPage() {
  const productionHouses = await getAllProductionHouses();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-xl font-bold sm:text-2xl">Production Houses</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Add a studio once here, then pick it on any movie — no duplicate names.
        </p>
      </div>
      <EntityManager
        label="production houses"
        fieldLabel="Production house name"
        items={productionHouses}
        addAction={addProductionHouseAction}
        deleteAction={(id) => deleteProductionHouseAction.bind(null, id)}
      />
    </div>
  );
}
