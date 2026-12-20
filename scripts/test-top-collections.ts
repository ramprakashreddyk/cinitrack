import assert from "node:assert/strict";
import { connectToDatabase, disconnectDatabase } from "../src/lib/db/mongodb";
import { CountryModel, MasterDataModel, MovieModel } from "../src/lib/db/models";
import { createMovie, deleteMovie } from "../src/services/movie.service";
import { catalogQuerySchema } from "../src/lib/validations";
import { queryMovieCatalog } from "../src/services/catalog.service";

/**
 * Integration test for Phase 15.2 (Top Collected Movies — yearly & all-time).
 * Run with: npx tsx --env-file=.env.local scripts/test-top-collections.ts
 */
async function run() {
  const ids: string[] = [];

  try {
    await connectToDatabase();

    const [country, genre] = await Promise.all([
      CountryModel.findOne({ code: "US" }).lean(),
      MasterDataModel.findOne({ type: "GENRE" }).lean(),
    ]);
    assert.ok(country && genre, "seeded US country and a genre must exist");

    const ts = Date.now();
    const thisYear = new Date().getUTCFullYear();

    const base = {
      synopsis: "A synopsis that is definitely longer than ten characters.",
      runtime: 120,
      originCountryId: country!._id.toString(),
      originalLanguage: "en",
      availableLanguages: ["en"],
      genreIds: [genre!._id.toString()],
      productionCompanyIds: [] as string[],
      productionType: "THEATRICAL" as const,
      galleryUrls: [] as string[],
      globalReleaseStatus: "RELEASED" as const,
      publicationStatus: "PUBLISHED" as const,
      currency: "USD",
    };

    // Blockbuster this year — highest collection.
    const topThisYear = await createMovie({
      ...base,
      title: `__test_TopThisYear_${ts}`,
      grossCollection: 300_000_000,
      budget: 100_000_000,
      primaryReleaseDate: new Date(Date.UTC(thisYear, 5, 1)),
    });
    ids.push(topThisYear._id.toString());

    // Mid performer, also this year.
    const midThisYear = await createMovie({
      ...base,
      title: `__test_MidThisYear_${ts}`,
      grossCollection: 100_000_000,
      budget: 80_000_000,
      primaryReleaseDate: new Date(Date.UTC(thisYear, 3, 1)),
    });
    ids.push(midThisYear._id.toString());

    // All-time biggest, but released last year — must not appear in "this year" scope.
    const allTimeBiggest = await createMovie({
      ...base,
      title: `__test_AllTimeBiggest_${ts}`,
      grossCollection: 500_000_000,
      budget: 150_000_000,
      primaryReleaseDate: new Date(Date.UTC(thisYear - 1, 0, 1)),
    });
    ids.push(allTimeBiggest._id.toString());

    // No collection data at all — must never appear in collection-sorted results.
    const noData = await createMovie({
      ...base,
      title: `__test_NoCollectionData_${ts}`,
      primaryReleaseDate: new Date(Date.UTC(thisYear, 2, 1)),
    });
    ids.push(noData._id.toString());

    // All-time top collections (no year scope).
    const allTime = await queryMovieCatalog(
      catalogQuerySchema.parse({ sort: "collection", limit: 10 })
    );
    const allTimeTitles = allTime.items.map((m) => m.title);
    assert.ok(
      allTimeTitles.indexOf(allTimeBiggest.title) <
        allTimeTitles.indexOf(topThisYear.title),
      "all-time biggest collection ranks above this year's top"
    );
    assert.ok(
      !allTimeTitles.includes(noData.title),
      "movies with no collection data are excluded from collection sort"
    );
    console.log("✅ All-time top-collections ranking and zero-data exclusion verified.");

    // This-year scope (existing `year` facet reused).
    const yearly = await queryMovieCatalog(
      catalogQuerySchema.parse({ sort: "collection", year: thisYear, limit: 10 })
    );
    const yearlyTitles = yearly.items.map((m) => m.title);
    assert.ok(
      yearlyTitles.indexOf(topThisYear.title) <
        yearlyTitles.indexOf(midThisYear.title),
      "within this year, higher collection ranks first"
    );
    assert.ok(
      !yearlyTitles.includes(allTimeBiggest.title),
      "last year's release is excluded from this-year scope"
    );
    console.log("✅ Yearly top-collections scoping verified.");

    console.log("\n🎉 All Phase 15.2 Top Collected Movies tests passed!");
  } finally {
    for (const id of ids) {
      await deleteMovie(id).catch(() => undefined);
    }
    await MovieModel.deleteMany({ title: { $regex: /^__test_/ } });
    await disconnectDatabase();
  }
}

run().catch((err) => {
  console.error("❌ Top-collections test failed:", err);
  process.exit(1);
});
