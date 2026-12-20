import { connectToDatabase, disconnectDatabase } from "../src/lib/db/mongodb";
import {
  createCountry,
  deleteCountry,
  createFilmIndustry,
  deleteFilmIndustry,
  createMasterData,
  deleteMasterData,
  MasterDataError,
} from "../src/services/master-data.service";

/**
 * Integration test for Master Data Service:
 * - Country & FilmIndustry distinct relationship
 * - Duplicate prevention (409 Conflict)
 * - Global Reference Integrity Protection (400 Bad Request on deleting referenced records)
 * Run with: npx tsx --env-file=.env.local scripts/test-master-data.ts
 */
async function testMasterDataService() {
  console.log("Connecting to MongoDB Atlas for Master Data tests...");
  await connectToDatabase();

  let countryId: string | null = null;
  let industryId: string | null = null;
  let genreId: string | null = null;

  try {
    // 1. Create Country
    const country = await createCountry({
      code: "ZZ",
      name: "Testlandia",
      continent: "TestContinent",
      isActive: true,
    });
    countryId = country._id.toString();
    console.log("✅ Created test country (ZZ).");

    // 2. Duplicate Country check (409)
    let dupCountryBlocked = false;
    try {
      await createCountry({
        code: "zz",
        name: "Testlandia Dup",
        continent: "TestContinent",
        isActive: true,
      });
    } catch (err) {
      if (err instanceof MasterDataError && err.statusCode === 409) {
        dupCountryBlocked = true;
      }
    }
    if (!dupCountryBlocked) {
      throw new Error("Duplicate country code was not rejected with 409");
    }
    console.log("✅ Duplicate country code rejected with 409 Conflict.");

    // 3. Create Film Industry linked to Country
    const industry = await createFilmIndustry({
      name: `Testwood_${Date.now()}`,
      countryId,
      description: "Test film industry",
      isActive: true,
    });
    industryId = industry._id.toString();
    console.log("✅ Created Film Industry linked to Country.");

    // 4. Reference Integrity Protection: deleting Country referenced by FilmIndustry must fail (400)
    let refBlocked = false;
    try {
      await deleteCountry(countryId);
    } catch (err) {
      if (err instanceof MasterDataError && err.statusCode === 400) {
        refBlocked = true;
      }
    }
    if (!refBlocked) {
      throw new Error(
        "Deleting a referenced country was NOT blocked by reference integrity protection"
      );
    }
    console.log(
      "✅ Reference Integrity Protection blocked deleting referenced country (400)."
    );

    // 5. Create & duplicate-check MasterData GENRE
    const code = `test-genre-${Date.now()}`;
    const genre = await createMasterData({
      type: "GENRE",
      code,
      name: "Test Noir",
      displayOrder: 1,
      isActive: true,
    });
    genreId = genre._id.toString();

    let dupGenreBlocked = false;
    try {
      await createMasterData({
        type: "GENRE",
        code,
        name: "Test Noir Dup",
        displayOrder: 2,
        isActive: true,
      });
    } catch (err) {
      if (err instanceof MasterDataError && err.statusCode === 409) {
        dupGenreBlocked = true;
      }
    }
    if (!dupGenreBlocked) {
      throw new Error("Duplicate master data item was not rejected with 409");
    }
    console.log("✅ Duplicate MasterData item rejected with 409 Conflict.");

    // 6. Clean up in dependency order
    await deleteFilmIndustry(industryId);
    industryId = null;
    await deleteCountry(countryId);
    countryId = null;
    await deleteMasterData(genreId);
    genreId = null;
    console.log("✅ Clean dependency-ordered deletion succeeded.");

    console.log("\n🎉 All Task 4.1 Master Data tests passed!");
  } finally {
    if (industryId) await deleteFilmIndustry(industryId).catch(() => {});
    if (countryId) await deleteCountry(countryId).catch(() => {});
    if (genreId) await deleteMasterData(genreId).catch(() => {});
    await disconnectDatabase();
  }
}

testMasterDataService().catch((err) => {
  console.error("❌ Master Data test failed:", err);
  process.exit(1);
});
