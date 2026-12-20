import { connectToDatabase, disconnectDatabase } from "../src/lib/db/mongodb";
import { CountryModel, MasterDataModel, MovieModel } from "../src/lib/db/models";
import { createMovie, updateMovie, deleteMovie } from "../src/services/movie.service";

/**
 * Integration test for Phase 15.1 (Budget & Box-Office fields on Movie).
 * Run with: npx tsx --env-file=.env.local scripts/test-box-office.ts
 */
function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

async function main() {
  console.log("Connecting to MongoDB Atlas for Box-Office field tests...");
  await connectToDatabase();

  let movieId: string | null = null;

  try {
    const [country, genre] = await Promise.all([
      CountryModel.findOne({ code: "US" }).lean(),
      MasterDataModel.findOne({ type: "GENRE" }).lean(),
    ]);
    assert(country && genre, "seeded US country and a genre must exist");

    const title = `Box Office Test Movie ${Date.now()}`;

    // 1. Create without budget/collection — fields default cleanly.
    const created = await createMovie({
      title,
      synopsis: "A synopsis that is definitely longer than ten characters.",
      runtime: 120,
      originCountryId: country._id.toString(),
      originalLanguage: "en",
      availableLanguages: ["en"],
      genreIds: [genre._id.toString()],
      productionCompanyIds: [],
      productionType: "THEATRICAL",
      galleryUrls: [],
      globalReleaseStatus: "UPCOMING",
      publicationStatus: "DRAFT",
      currency: "USD",
    });
    movieId = created._id.toString();
    assert(created.budget == null, "budget defaults to null when omitted");
    assert(created.grossCollection == null, "grossCollection defaults to null when omitted");
    assert(created.currency === "USD", "currency defaults to USD");
    console.log("✅ Movie created with no budget/collection — defaults clean.");

    // 2. Update with budget + gross collection.
    const updated = await updateMovie(movieId, {
      budget: 50_000_000,
      grossCollection: 120_000_000,
      currency: "usd",
    });
    assert(updated.budget === 50_000_000, "budget persisted");
    assert(updated.grossCollection === 120_000_000, "grossCollection persisted");
    assert(updated.currency === "USD", "currency normalized to uppercase by schema");
    console.log("✅ Budget & gross collection persisted; currency normalized.");

    // 3. Recovery % is a derived value — never stored on the document.
    const raw = await MovieModel.findById(movieId).lean();
    assert(
      !("recoveryPercent" in (raw as object)) && !("recoveryPct" in (raw as object)),
      "recovery % must never be persisted — it is computed on read"
    );
    console.log("✅ Recovery % confirmed derived-only (not persisted).");

    // 4. Clearing collection back to null.
    const cleared = await updateMovie(movieId, { grossCollection: null });
    assert(cleared.grossCollection === null, "grossCollection can be cleared back to null");
    assert(cleared.budget === 50_000_000, "budget untouched by unrelated update");
    console.log("✅ grossCollection clears to null without affecting budget.");

    console.log("\n🎉 All Phase 15.1 Budget & Box-Office tests passed!");
  } finally {
    if (movieId) await deleteMovie(movieId).catch(() => undefined);
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error("❌ Box-office test failed:", err);
  process.exit(1);
});
