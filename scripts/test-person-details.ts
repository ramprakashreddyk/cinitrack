import assert from "node:assert/strict";
import mongoose from "mongoose";
import { connectToDatabase } from "../src/lib/db/mongodb";
import {
  CountryModel,
  MasterDataModel,
  MovieCreditModel,
  MovieModel,
  PersonModel,
} from "../src/lib/db/models";
import { getPersonFilmography } from "../src/services/person-details.service";

async function run() {
  let countryId = "";
  let genreId = "";
  let personId = "";
  let pubOldId = "";
  let pubNewId = "";
  let draftId = "";

  try {
    await connectToDatabase();
    const ts = Date.now();

    const country = await CountryModel.create({
      name: `__test_PerCountry_${ts}`,
      code: "XP",
      continent: "Asia",
      isActive: true,
    });
    countryId = String(country._id);

    const genre = await MasterDataModel.create({
      type: "GENRE",
      name: `__test_PerGenre_${ts}`,
      code: `XP${String(ts).slice(-4)}`,
      isActive: true,
    });
    genreId = String(genre._id);

    const person = await PersonModel.create({
      name: `__test_Talent_${ts}`,
      countryId,
      professions: ["DIRECTOR", "MUSIC_DIRECTOR"],
    });
    personId = String(person._id);

    const pubOld = await MovieModel.create({
      title: `__test_Old_Movie_${ts}`,
      slug: `test-per-old-${ts}`,
      synopsis: "Older published movie for chronological sort.",
      runtime: 130,
      originCountryId: countryId,
      originalLanguage: "en",
      genreIds: [genreId],
      productionType: "THEATRICAL",
      primaryReleaseDate: new Date("2022-01-01T00:00:00Z"),
      globalReleaseStatus: "RELEASED",
      publicationStatus: "PUBLISHED",
    });

    const pubNew = await MovieModel.create({
      title: `__test_New_Movie_${ts}`,
      slug: `test-per-new-${ts}`,
      synopsis: "Newer published movie for chronological sort.",
      runtime: 145,
      originCountryId: countryId,
      originalLanguage: "en",
      genreIds: [genreId],
      productionType: "THEATRICAL",
      primaryReleaseDate: new Date("2025-06-01T00:00:00Z"),
      globalReleaseStatus: "NOW_SHOWING",
      publicationStatus: "PUBLISHED",
    });

    const draftMovie = await MovieModel.create({
      title: `__test_Draft_Movie_${ts}`,
      slug: `test-per-draft-${ts}`,
      synopsis: "Draft movie that must be excluded from filmography.",
      runtime: 110,
      originCountryId: countryId,
      originalLanguage: "en",
      genreIds: [genreId],
      productionType: "THEATRICAL",
      primaryReleaseDate: new Date("2026-01-01T00:00:00Z"),
      globalReleaseStatus: "PLANNED",
      publicationStatus: "DRAFT",
    });

    pubOldId = String(pubOld._id);
    pubNewId = String(pubNew._id);
    draftId = String(draftMovie._id);

    await MovieCreditModel.create([
      {
        movieId: pubOldId,
        personId,
        department: "MUSIC",
        role: "Music Director",
        billingOrder: 0,
        isLead: false,
      },
      {
        movieId: pubNewId,
        personId,
        department: "DIRECTING",
        role: "Director",
        billingOrder: 0,
        isLead: true,
      },
      {
        movieId: draftId,
        personId,
        department: "DIRECTING",
        role: "Director",
        billingOrder: 0,
        isLead: true,
      },
    ]);

    const res = await getPersonFilmography(personId);
    assert.equal(res.credits.length, 2, "Draft movie must be excluded");
    assert.equal(String(res.credits[0].movie._id), pubNewId, "Newest first");
    assert.equal(String(res.credits[1].movie._id), pubOldId);
    assert.equal(res.grouped.directing.length, 1);
    assert.equal(res.grouped.music.length, 1);
    assert.equal(res.stats.totalMovies, 2);

    console.log("ALL PERSON FILMOGRAPHY TESTS PASSED");
  } finally {
    const mIds = [pubOldId, pubNewId, draftId].filter(Boolean);
    if (mIds.length) {
      await MovieCreditModel.deleteMany({ movieId: { $in: mIds } }).catch(() => {});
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
