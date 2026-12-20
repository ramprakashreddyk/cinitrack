import { connectToDatabase, disconnectDatabase } from "../src/lib/db/mongodb";
import { CountryModel } from "../src/lib/db/models";
import {
  createPerson,
  listPeople,
  searchPeople,
  updatePerson,
  deletePerson,
  PersonServiceError,
} from "../src/services/person.service";

/**
 * Integration test for Person Service:
 * - Create person with query-parameterized HTTPS image URL
 * - Duplicate prevention (409 Conflict)
 * - Paginated list & autocomplete search
 * - Update & delete cleanup
 * Run with: npx tsx --env-file=.env.local scripts/test-people.ts
 */
async function testPersonService() {
  console.log("Connecting to MongoDB Atlas for People tests...");
  await connectToDatabase();

  let personId: string | null = null;

  try {
    const country = await CountryModel.findOne({ code: "IN" }).lean();
    if (!country) {
      throw new Error("Expected seeded country 'IN' to exist");
    }

    const uniqueName = `S. S. TestDirector ${Date.now()}`;
    const created = await createPerson({
      name: uniqueName,
      countryId: country._id.toString(),
      professions: ["DIRECTOR", "WRITER"],
      profileImageUrl:
        "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=400&q=80",
      biography: "Test biography for automated integration verification.",
    });
    personId = created._id.toString();
    console.log("✅ Created person with query-parameterized profileImageUrl.");

    // Duplicate check (409)
    let dupBlocked = false;
    try {
      await createPerson({
        name: uniqueName,
        countryId: country._id.toString(),
        professions: ["DIRECTOR"],
      });
    } catch (err) {
      if (err instanceof PersonServiceError && err.statusCode === 409) {
        dupBlocked = true;
      }
    }
    if (!dupBlocked) {
      throw new Error("Duplicate person was not rejected with 409 Conflict");
    }
    console.log("✅ Duplicate person rejected with 409 Conflict.");

    // Autocomplete search
    const searchRes = await searchPeople(uniqueName.slice(0, 12));
    if (!searchRes.items.some((p) => p._id.toString() === personId)) {
      throw new Error("Search autocomplete did not return created person");
    }
    console.log("✅ Autocomplete search returned created person.");

    // Paginated list
    const listRes = await listPeople({ page: 1, limit: 10, profession: "DIRECTOR" });
    if (listRes.items.length === 0) {
      throw new Error("Paginated list returned 0 directors");
    }
    console.log("✅ Paginated list with profession filter succeeded.");

    // Update
    const updated = await updatePerson(personId, {
      biography: "Updated biography.",
    });
    if (updated.biography !== "Updated biography.") {
      throw new Error("Person update did not persist");
    }
    console.log("✅ Person update succeeded.");

    // Clean delete
    await deletePerson(personId);
    personId = null;
    console.log("✅ Clean person deletion succeeded.");

    console.log("\n🎉 All Task 5.1 People Service tests passed!");
  } finally {
    if (personId) await deletePerson(personId).catch(() => {});
    await disconnectDatabase();
  }
}

testPersonService().catch((err) => {
  console.error("❌ People test failed:", err);
  process.exit(1);
});
