import { connectToDatabase, disconnectDatabase } from "../src/lib/db/mongodb";
import {
  CountryModel,
  MasterDataModel,
  MovieModel,
  MovieCreditModel,
  PersonModel,
} from "../src/lib/db/models";
import { createMovie, deleteMovie } from "../src/services/movie.service";
import { createPerson, deletePerson } from "../src/services/person.service";
import {
  addMovieCredit,
  batchReplaceMovieCredits,
  listMovieCredits,
  removeMovieCredit,
  updateMovieCredit,
  MovieCreditServiceError,
} from "../src/services/movie-credit.service";

/**
 * Integration test for Task 7.2 Movie Credits Service:
 * - Deterministic ordering by billingOrder
 * - Draft movie credits hidden from non-admins (404)
 * - Batch replace & reorder
 * - Removing a credit preserves the underlying Person document
 * Run with: npx tsx --env-file=.env.local scripts/test-movie-credits.ts
 */
async function testMovieCreditsService() {
  console.log("Connecting to MongoDB Atlas for Movie Credits tests...");
  await connectToDatabase();

  let movieId: string | null = null;
  let person1Id: string | null = null;
  let person2Id: string | null = null;

  try {
    const [country, genre] = await Promise.all([
      CountryModel.findOne({ code: "US" }).lean(),
      MasterDataModel.findOne({ type: "GENRE" }).lean(),
    ]);
    if (!country || !genre) {
      throw new Error("Expected seeded country 'US' and a GENRE to exist");
    }

    const ts = Date.now();
    const p1 = await createPerson({
      name: `Credit Director ${ts}`,
      countryId: country._id.toString(),
      professions: ["DIRECTOR"],
    });
    const p2 = await createPerson({
      name: `Credit Actor ${ts}`,
      countryId: country._id.toString(),
      professions: ["ACTOR"],
    });
    person1Id = p1._id.toString();
    person2Id = p2._id.toString();

    const movie = await createMovie({
      title: `Credits Test Film ${ts}`,
      synopsis: "A test film created to verify deterministic credit ordering.",
      runtime: 120,
      originCountryId: country._id.toString(),
      originalLanguage: "en",
      availableLanguages: ["en"],
      genreIds: [genre._id.toString()],
      productionCompanyIds: [],
      productionType: "THEATRICAL",
      galleryUrls: [],
      primaryReleaseDate: new Date("2026-12-15"),
      globalReleaseStatus: "UPCOMING",
      publicationStatus: "DRAFT",
      currency: "USD",
    });
    movieId = movie._id.toString();

    // 1. Draft movie credits hidden from non-admins (404)
    let hiddenFromPublic = false;
    try {
      await listMovieCredits(movieId, false);
    } catch (err) {
      if (err instanceof MovieCreditServiceError && err.statusCode === 404) {
        hiddenFromPublic = true;
      }
    }
    if (!hiddenFromPublic) {
      throw new Error("Draft movie credits were NOT hidden from non-admins");
    }
    console.log("✅ Draft movie credits hidden from non-admins (404).");

    // 2. Add credits out of billingOrder and verify deterministic sorting
    const c2 = await addMovieCredit(movieId, {
      personId: person2Id,
      department: "ACTING",
      role: "Lead Actor",
      characterName: "Alex Mercer",
      billingOrder: 2,
      isLead: true,
    });
    const c1 = await addMovieCredit(movieId, {
      personId: person1Id,
      department: "DIRECTING",
      role: "Director",
      billingOrder: 1,
      isLead: false,
    });

    const ordered = await listMovieCredits(movieId, true);
    if (
      ordered.length !== 2 ||
      ordered[0]._id.toString() !== c1?._id.toString() ||
      ordered[1]._id.toString() !== c2?._id.toString()
    ) {
      throw new Error("Credits were not returned in deterministic billingOrder");
    }
    console.log("✅ Deterministic billingOrder sorting verified.");

    // 3. Batch replace & reorder (swap order)
    const reordered = await batchReplaceMovieCredits(movieId, [
      {
        personId: person2Id,
        department: "ACTING",
        role: "Lead Actor",
        characterName: "Alex Mercer",
        billingOrder: 0,
        isLead: true,
      },
      {
        personId: person1Id,
        department: "DIRECTING",
        role: "Director",
        billingOrder: 1,
        isLead: false,
      },
    ]);
    if (reordered[0].role !== "Lead Actor" || reordered[1].role !== "Director") {
      throw new Error("Batch replace did not reorder credits cleanly");
    }
    console.log("✅ Batch replace & reorder verified.");

    // 4. Update single credit
    const updated = await updateMovieCredit(
      movieId,
      reordered[0]._id.toString(),
      { characterName: "Updated Character" }
    );
    if (updated?.characterName !== "Updated Character") {
      throw new Error("Single credit update failed");
    }
    console.log("✅ Single credit update verified.");

    // 5. Remove credit and verify underlying Person still exists
    await removeMovieCredit(movieId, reordered[0]._id.toString());
    const personStillExists = await PersonModel.exists({ _id: person2Id });
    if (!personStillExists) {
      throw new Error("Removing a credit deleted the underlying Person!");
    }
    console.log("✅ Removing credit preserves underlying Person document.");

    // Cleanup remaining credit & movie & people
    await MovieCreditModel.deleteMany({ movieId });
    await deleteMovie(movieId);
    movieId = null;
    await deletePerson(person1Id);
    person1Id = null;
    await deletePerson(person2Id);
    person2Id = null;
    console.log("✅ Clean test teardown succeeded.");

    console.log("\n🎉 All Task 7.2 Movie Credits Service tests passed!");
  } finally {
    if (movieId) {
      await MovieCreditModel.deleteMany({ movieId }).catch(() => {});
      await deleteMovie(movieId).catch(() => {});
    }
    if (person1Id) await deletePerson(person1Id).catch(() => {});
    if (person2Id) await deletePerson(person2Id).catch(() => {});
    await disconnectDatabase();
  }
}

testMovieCreditsService().catch((err) => {
  console.error("❌ Movie Credits test failed:", err);
  process.exit(1);
});
