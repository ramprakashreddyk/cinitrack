import { getAllPeople } from "@/lib/people";
import { addPersonAction, deletePersonAction } from "@/app/actions";
import { EntityManager } from "@/components/entity-manager";

export default async function PeoplePage() {
  const people = await getAllPeople();

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <h1 className="text-xl font-bold sm:text-2xl">People</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Actors, actresses and directors. Add someone once here, then pick them on any
          movie — no duplicate names.
        </p>
      </div>
      <EntityManager
        label="people"
        fieldLabel="Person name"
        items={people}
        addAction={addPersonAction}
        deleteAction={(id) => deletePersonAction.bind(null, id)}
      />
    </div>
  );
}
