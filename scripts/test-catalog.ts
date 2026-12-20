import assert from "node:assert/strict";
import mongoose from "mongoose";
import { connectToDatabase } from "../src/lib/db/mongodb";
import {
  CompanyModel,
  CountryModel,
  MasterDataModel,
  MovieCreditModel,
  MovieModel,
  MovieReleaseModel,
  PersonModel,
} from "../src/lib/db/models";
import { catalogQuerySchema } from "../src/lib/validations";
import { queryMovieCatalog } from "../src/services/catalog.service";

async function run() {
  let countryAId = "";
  let countryBId = "";
  let genreId = "";
  let directorId = "";
  let musicDirId = "";
  let companyId = "";
  let pubMovieId = "";
  let draftMovieId = "";

  try {
    await connectToDatabase();

    const ts = Date.now();
    const countryA = await CountryModel.create({
      name: `__test_CountryA_${ts}`,
      code: "XA",
      continent: "Asia",
      isActive: true,
    });
    const countryB = await CountryModel.create({
      name: `__test_CountryB_${ts}`,
      code: "XB",
      continent: "Europe",
      isActive: true,
    });
    countryAId = String(countryA._id);
    countryBId = String(countryB._id);

    const genre = await MasterDataModel.create({
      type: "GENRE",
      name: `__test_Genre_${ts}`,
      code: `XG${String(ts).slice(-4)}`,
      isActive: true,
    });
    genreId = String(genre._id);

    const director = await PersonModel.create({
      name: `__test_Rajamouli_${ts}`,
      countryId: countryAId,
      professions: ["DIRECTOR"],
    });
    const musicDir = await PersonModel.create({
      name: `__test_Keeravani_${ts}`,
      countryId: countryAId,
      professions: ["MUSIC_DIRECTOR"],
    });
    directorId = String(director._id);
    musicDirId = String(musicDir._id);

    const company = await CompanyModel.create({
      name: `__test_Vyjayanthi_${ts}`,
      type: "PRODUCTION",
      countryId: countryAId,
    });
    companyId = String(company._id);

    const pubMovie = await MovieModel.create({
      title: `__test_Catalog_Published_${ts}`,
      slug: `test-catalog-pub-${ts}`,
      synopsis: "A test published movie for catalog verification.",
      runtime: 150,
      originCountryId: countryAId,
      originalLanguage: "te",
      genreIds: [genreId],
      productionCompanyIds: [companyId],
      productionType: "THEATRICAL",
      primaryReleaseDate: new Date("2026-06-01T00:00:00Z"),
      globalReleaseStatus: "NOW_SHOWING",
      publicationStatus: "PUBLISHED",
    });
    const draftMovie = await MovieModel.create({
      title: `__test_Catalog_Draft_${ts}`,
      slug: `test-catalog-draft-${ts}`,
      synopsis: "A test draft movie that must stay hidden.",
      runtime: 120,
      originCountryId: countryAId,
      originalLanguage: "te",
      genreIds: [genreId],
      productionCompanyIds: [companyId],
      productionType: "THEATRICAL",
      primaryReleaseDate: new Date("2026-06-01T00:00:00Z"),
      globalReleaseStatus: "NOW_SHOWING",
      publicationStatus: "DRAFT",
    });
    pubMovieId = String(pubMovie._id);
    draftMovieId = String(draftMovie._id);

    await MovieCreditModel.create([
      {
        movieId: pubMovieId,
        personId: directorId,
        department: "DIRECTING",
        role: "Director",
        billingOrder: 0,
        isLead: true,
      },
      {
        movieId: pubMovieId,
        personId: musicDirId,
        department: "MUSIC",
        role: "Music Director",
        billingOrder: 1,
        isLead: false,
      },
      {
        movieId: draftMovieId,
        personId: directorId,
        department: "DIRECTING",
        role: "Director",
        billingOrder: 0,
        isLead: true,
      },
    ]);

    await MovieReleaseModel.create([
      {
        movieId: pubMovieId,
        countryId: countryAId,
        releaseType: "THEATRICAL",
        releaseDate: new Date("2026-06-01T00:00:00Z"),
        releaseStatus: "NOW_SHOWING",
      },
      {
        movieId: pubMovieId,
        countryId: countryBId,
        releaseType: "THEATRICAL",
        releaseDate: new Date("2026-08-01T00:00:00Z"),
        releaseStatus: "UPCOMING",
      },
    ]);

    // 1. Search by Director name (excludes draft!)
    const byDirector = await queryMovieCatalog(
      catalogQuerySchema.parse({ search: `Rajamouli_${ts}` })
    );
    assert.equal(byDirector.items.length, 1);
    assert.equal(String(byDirector.items[0]._id), pubMovieId);

    // 2. Search by Music Director name
    const byMusic = await queryMovieCatalog(
      catalogQuerySchema.parse({ search: `Keeravani_${ts}` })
    );
    assert.equal(byMusic.items.length, 1);

    // 3. Search by Production Company name
    const byCompanyName = await queryMovieCatalog(
      catalogQuerySchema.parse({ search: `Vyjayanthi_${ts}` })
    );
    assert.equal(byCompanyName.items.length, 1);

    // 4. Filter by personId + department MUSIC
    const byMusicFilter = await queryMovieCatalog(
      catalogQuerySchema.parse({ personId: musicDirId, department: "MUSIC" })
    );
    assert.equal(byMusicFilter.items.length, 1);

    // 5. Filter by companyId
    const byCompanyId = await queryMovieCatalog(
      catalogQuerySchema.parse({ companyId })
    );
    assert.equal(byCompanyId.items.length, 1);

    // 6. Territory-aware status: Country A is now-showing, Country B is upcoming
    const countryANow = await queryMovieCatalog(
      catalogQuerySchema.parse({ countryId: countryAId, status: "now-showing" })
    );
    assert.equal(countryANow.items.length, 1);

    const countryBNow = await queryMovieCatalog(
      catalogQuerySchema.parse({ countryId: countryBId, status: "now-showing" })
    );
    assert.equal(countryBNow.items.length, 0);

    const countryBUpcoming = await queryMovieCatalog(
      catalogQuerySchema.parse({ countryId: countryBId, status: "upcoming" })
    );
    assert.equal(countryBUpcoming.items.length, 1);

    console.log("ALL CATALOG SERVICE TESTS PASSED");
  } finally {
    if (pubMovieId || draftMovieId) {
      const ids = [pubMovieId, draftMovieId].filter(Boolean);
      await MovieCreditModel.deleteMany({ movieId: { $in: ids } }).catch(() => {});
      await MovieReleaseModel.deleteMany({ movieId: { $in: ids } }).catch(() => {});
      await MovieModel.deleteMany({ _id: { $in: ids } }).catch(() => {});
    }
    if (companyId) await CompanyModel.findByIdAndDelete(companyId).catch(() => {});
    const pIds = [directorId, musicDirId].filter(Boolean);
    if (pIds.length) await PersonModel.deleteMany({ _id: { $in: pIds } }).catch(() => {});
    if (genreId) await MasterDataModel.findByIdAndDelete(genreId).catch(() => {});
    const cIds = [countryAId, countryBId].filter(Boolean);
    if (cIds.length) await CountryModel.deleteMany({ _id: { $in: cIds } }).catch(() => {});
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
