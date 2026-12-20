import { connectToDatabase, disconnectDatabase } from "../src/lib/db/mongodb";
import {
  CompanyModel,
  CountryModel,
  MasterDataModel,
  MovieModel,
  MovieReleaseModel,
} from "../src/lib/db/models";
import {
  createMovie,
  deleteMovie,
  getMovieById,
  listMoviesPublic,
  listMoviesAdmin,
  updateMovie,
  updatePublicationStatus,
  MovieServiceError,
} from "../src/services/movie.service";
import {
  createRelease,
  listReleases,
  updateRelease,
  MovieReleaseServiceError,
} from "../src/services/movie-release.service";

/**
 * Integration test for Task 7.1 (movie + regional release services).
 * Run with: npx tsx --env-file=.env.local scripts/test-movies.ts
 */
function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

async function expectError(
  fn: () => Promise<unknown>,
  ErrClass: new (...a: never[]) => Error & { statusCode: number },
  status: number,
  label: string
) {
  try {
    await fn();
  } catch (err) {
    if (err instanceof ErrClass && err.statusCode === status) {
      console.log(`✅ ${label} (${status})`);
      return;
    }
    throw new Error(`${label}: wrong error: ${String(err)}`);
  }
  throw new Error(`${label}: expected ${status} but call succeeded`);
}

async function main() {
  console.log("Connecting to MongoDB Atlas for Movie tests...");
  await connectToDatabase();

  const ids: string[] = [];
  let companyId: string | null = null;

  try {
    const [us, india, genre] = await Promise.all([
      CountryModel.findOne({ code: "US" }).lean(),
      CountryModel.findOne({ code: "IN" }).lean(),
      MasterDataModel.findOne({ type: "GENRE" }).lean(),
    ]);
    assert(us && india && genre, "seeded US/IN countries and a genre must exist");

    const company = await CompanyModel.create({
      name: `CineTrack Movie Test Co ${Date.now()}`,
      type: "BOTH",
      countryId: us._id,
      isActive: true,
    });
    companyId = company._id.toString();

    const title = `Slug Test Movie ${Date.now()}`;
    const base = {
      title,
      synopsis: "A synopsis that is definitely longer than ten characters.",
      runtime: 120,
      originCountryId: us._id.toString(),
      originalLanguage: "en",
      availableLanguages: ["en"],
      genreIds: [genre._id.toString()],
      productionCompanyIds: [companyId],
      productionType: "THEATRICAL" as const,
      galleryUrls: [],
      primaryReleaseDate: new Date("2030-01-01"),
      globalReleaseStatus: "UPCOMING" as const,
      publicationStatus: "DRAFT" as const,
      currency: "USD",
    };

    // Create + unique slug
    const m1 = await createMovie(base);
    const m2 = await createMovie(base);
    ids.push(m1._id.toString(), m2._id.toString());
    assert(m1.slug !== m2.slug, "slugs must be unique");
    assert(m2.slug.startsWith(m1.slug), "second slug is a suffixed variant");
    assert(m1.publicationStatus === "DRAFT", "defaults to DRAFT");
    console.log(`✅ Created movies with unique slugs (${m1.slug}, ${m2.slug}).`);

    // Bad references
    await expectError(
      () => createMovie({ ...base, originCountryId: "0".repeat(24) }),
      MovieServiceError,
      404,
      "Unknown origin country rejected"
    );

    // Draft hidden from public
    const id1 = m1._id.toString();
    await expectError(
      () => getMovieById(id1, false),
      MovieServiceError,
      404,
      "Draft movie hidden from non-admin"
    );
    assert((await getMovieById(id1, true))._id, "admin can read draft");
    const pubList = await listMoviesPublic({ search: title });
    assert(pubList.items.length === 0, "draft absent from public list");
    const admList = await listMoviesAdmin({ search: title, publicationStatus: "DRAFT" });
    assert(admList.items.length === 2, "admin list shows both drafts");
    console.log("✅ Draft excluded from public list; visible to admin.");

    // Update keeps slug, doesn't touch publication status
    const upd = await updateMovie(id1, { title: "Renamed", runtime: 130 });
    assert(upd.slug === m1.slug, "slug stable on rename");
    assert(upd.publicationStatus === "DRAFT", "update leaves status alone");
    console.log("✅ Update keeps slug stable.");

    // Publication transitions
    await updatePublicationStatus(id1, "PUBLISHED");
    assert((await getMovieById(id1, false)).title === "Renamed", "published is public");
    assert(
      (await listMoviesPublic({ search: "Renamed" })).items.some(
        (i) => i._id.toString() === id1
      ),
      "published in public list"
    );
    await expectError(
      () => updatePublicationStatus(id1, "PUBLISHED"),
      MovieServiceError,
      400,
      "No-op status change rejected"
    );
    await updatePublicationStatus(id1, "ARCHIVED");
    await expectError(
      () => getMovieById(id1, false),
      MovieServiceError,
      404,
      "Archived movie hidden from non-admin"
    );
    await expectError(
      () => updatePublicationStatus(id1, "PUBLISHED"),
      MovieServiceError,
      400,
      "Archived -> PUBLISHED blocked"
    );
    const restored = await updatePublicationStatus(id1, "DRAFT");
    assert(restored.publicationStatus === "DRAFT", "restore lands in DRAFT");
    console.log("✅ Publish / archive / restore transitions behave.");

    // Releases
    const rel = await createRelease(id1, {
      countryId: india._id.toString(),
      releaseType: "THEATRICAL",
      releaseStatus: "UPCOMING",
      releaseDate: new Date("2030-02-01"),
      releaseDatePrecision: "EXACT",
      distributorId: companyId,
    });
    console.log("✅ Created regional theatrical release.");

    await expectError(
      () =>
        createRelease(id1, {
          countryId: india._id.toString(),
          releaseType: "THEATRICAL",
          releaseStatus: "PLANNED",
          releaseDate: new Date("2030-03-01"),
          releaseDatePrecision: "EXACT",
        }),
      MovieReleaseServiceError,
      409,
      "Duplicate movie+country+type release rejected"
    );

    // Same country, different type is fine
    const stream = await createRelease(id1, {
      countryId: india._id.toString(),
      releaseType: "DIGITAL_STREAMING",
      releaseStatus: "PLANNED",
      releaseDate: new Date("2030-04-01"),
      releaseDatePrecision: "EXACT",
      streamingPlatform: "TestFlix",
    });
    console.log("✅ Same country with different release type allowed.");

    await expectError(
      () =>
        createRelease(id1, {
          countryId: us._id.toString(),
          releaseType: "THEATRICAL",
          releaseStatus: "STREAMING_NOW",
          releaseDate: new Date("2030-04-01"),
          releaseDatePrecision: "EXACT",
        }),
      MovieReleaseServiceError,
      400,
      "Status not valid for release type rejected"
    );

    // Update that would collide
    await expectError(
      () =>
        updateRelease(id1, stream._id.toString(), {
          releaseType: "THEATRICAL",
          releaseStatus: "PLANNED",
        }),
      MovieReleaseServiceError,
      409,
      "Update causing duplicate rejected"
    );
    const patched = await updateRelease(id1, rel._id.toString(), {
      releaseStatus: "NOW_SHOWING",
    });
    assert(patched.releaseStatus === "NOW_SHOWING", "release status updated");

    // Releases of non-public movie hidden from non-admin
    await expectError(
      () => listReleases(id1, false),
      MovieServiceError,
      404,
      "Releases of draft movie hidden from non-admin"
    );
    assert((await listReleases(id1, true)).length === 2, "admin sees 2 releases");

    // Global fallback date must not create country releases
    const id2 = m2._id.toString();
    assert(
      (await MovieReleaseModel.countDocuments({ movieId: id2 })) === 0,
      "global fallback creates no regional releases"
    );
    console.log("✅ Global fallback date creates no per-country releases.");

    // Delete guard
    await expectError(
      () => deleteMovie(id1),
      MovieServiceError,
      400,
      "Delete blocked while releases exist"
    );
    await deleteMovie(id2);
    ids.splice(ids.indexOf(id2), 1);
    console.log("✅ Clean delete of dependency-free movie.");

    console.log("\n🎉 All Task 7.1 Movie & Release service tests passed!");
  } finally {
    for (const id of ids) {
      await MovieReleaseModel.deleteMany({ movieId: id });
      await MovieModel.deleteOne({ _id: id });
    }
    if (companyId) await CompanyModel.deleteOne({ _id: companyId });
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error("❌ Movie test failed:", err);
  process.exit(1);
});
