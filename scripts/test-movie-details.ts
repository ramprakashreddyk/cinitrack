import assert from "node:assert/strict";
import mongoose from "mongoose";
import { connectToDatabase } from "../src/lib/db/mongodb";
import {
  CountryModel,
  MasterDataModel,
  MovieCreditModel,
  MovieModel,
  MovieReleaseModel,
  PersonModel,
} from "../src/lib/db/models";
import {
  getMovieDetailsBySlug,
  MovieDetailsServiceError,
} from "../src/services/movie-details.service";

async function run() {
  let countryId = "";
  let genreId = "";
  let personId = "";
  let pubMovieId = "";
  let draftMovieId = "";

  try {
    await connectToDatabase();
    const ts = Date.now();

    const country = await CountryModel.create({
      name: `__test_DetCountry_${ts}`,
      code: "XD",
      continent: "Asia",
      isActive: true,
    });
    countryId = String(country._id);

    const genre = await MasterDataModel.create({
      type: "GENRE",
      name: `__test_DetGenre_${ts}`,
      code: `XD${String(ts).slice(-4)}`,
      isActive: true,
    });
    genreId = String(genre._id);

    const person = await PersonModel.create({
      name: `__test_DetDirector_${ts}`,
      countryId,
      professions: ["DIRECTOR"],
    });
    personId = String(person._id);

    const pubSlug = `test-details-pub-${ts}`;
    const draftSlug = `test-details-draft-${ts}`;

    const pubMovie = await MovieModel.create({
      title: `__test_Details_Pub_${ts}`,
      slug: pubSlug,
      synopsis: "Published movie details verification synopsis.",
      runtime: 140,
      originCountryId: countryId,
      originalLanguage: "en",
      genreIds: [genreId],
      productionType: "THEATRICAL",
      primaryReleaseDate: new Date("2026-05-01T00:00:00Z"),
      globalReleaseStatus: "NOW_SHOWING",
      publicationStatus: "PUBLISHED",
    });

    const draftMovie = await MovieModel.create({
      title: `__test_Details_Draft_${ts}`,
      slug: draftSlug,
      synopsis: "Draft movie details verification synopsis.",
      runtime: 110,
      originCountryId: countryId,
      originalLanguage: "en",
      genreIds: [genreId],
      productionType: "THEATRICAL",
      primaryReleaseDate: new Date("2026-05-01T00:00:00Z"),
      globalReleaseStatus: "PLANNED",
      publicationStatus: "DRAFT",
    });

    pubMovieId = String(pubMovie._id);
    draftMovieId = String(draftMovie._id);

    await MovieCreditModel.create({
      movieId: pubMovieId,
      personId,
      department: "DIRECTING",
      role: "Director",
      billingOrder: 0,
      isLead: true,
    });

    await MovieReleaseModel.create({
      movieId: pubMovieId,
      countryId,
      releaseType: "THEATRICAL",
      releaseDate: new Date("2026-05-01T00:00:00Z"),
      releaseStatus: "NOW_SHOWING",
      certification: "PG-13",
    });

    // 1. Public user can fetch published movie with credits & releases
    const pubDetails = await getMovieDetailsBySlug(pubSlug, false);
    assert.equal(pubDetails.movie.slug, pubSlug);
    assert.equal(pubDetails.credits.length, 1);
    assert.equal(pubDetails.releases.length, 1);

    // 2. Non-admin gets 404 for draft movie
    await assert.rejects(
      () => getMovieDetailsBySlug(draftSlug, false),
      (err: unknown) =>
        err instanceof MovieDetailsServiceError && err.statusCode === 404
    );

    // 3. Admin can inspect draft movie
    const adminDraft = await getMovieDetailsBySlug(draftSlug, true);
    assert.equal(adminDraft.movie.slug, draftSlug);

    console.log("ALL MOVIE DETAILS TESTS PASSED");
  } finally {
    const mIds = [pubMovieId, draftMovieId].filter(Boolean);
    if (mIds.length) {
      await MovieCreditModel.deleteMany({ movieId: { $in: mIds } }).catch(() => {});
      await MovieReleaseModel.deleteMany({ movieId: { $in: mIds } }).catch(() => {});
      await MovieModel.deleteMany({ _id: { $in: mIds } }).catch(() => {});
    }
    if (personId) await PersonModel.findByIdAndDelete(personId).catch(() => {});
    if (genreId) await MasterDataModel.findByIdAndDelete(genreId).catch(() => {});
    if (countryId) await CountryModel.findByIdAndDelete(countryId).catch(() => {});
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
