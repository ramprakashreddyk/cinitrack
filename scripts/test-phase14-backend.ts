import assert from "node:assert/strict";
import mongoose from "mongoose";
import { connectToDatabase } from "../src/lib/db/mongodb";
import {
  AuditLogModel,
  CountryModel,
  MasterDataModel,
  MovieModel,
  RatingModel,
  ReviewModel,
  UserModel,
  WatchlistModel,
} from "../src/lib/db/models";
import {
  checkWatchlistStatus,
  listUserWatchlist,
  toggleWatchlist,
} from "../src/services/watchlist.service";
import {
  deleteRating,
  getMovieRatingSummary,
  upsertRating,
} from "../src/services/rating.service";
import {
  createReview,
  listMovieReviews,
  moderateReview,
  reportReview,
  ReviewServiceError,
  updateOwnReview,
} from "../src/services/review.service";

async function run() {
  let countryId = "";
  let genreId = "";
  let userAId = "";
  let userBId = "";
  let movieId = "";
  const auditIds: string[] = [];

  try {
    await connectToDatabase();
    const ts = Date.now();

    const country = await CountryModel.create({
      name: `__test_P14Country_${ts}`,
      code: "X4",
      continent: "Asia",
      isActive: true,
    });
    countryId = String(country._id);

    const genre = await MasterDataModel.create({
      type: "GENRE",
      name: `__test_P14Genre_${ts}`,
      code: `X4${String(ts).slice(-4)}`,
      isActive: true,
    });
    genreId = String(genre._id);

    const userA = await UserModel.create({
      name: "__test_UserA",
      email: `__test_p14_a_${ts}@cinetrack.local`,
      passwordHash: "hash",
      role: "USER",
      status: "ACTIVE",
    });
    const userB = await UserModel.create({
      name: "__test_UserB",
      email: `__test_p14_b_${ts}@cinetrack.local`,
      passwordHash: "hash",
      role: "ADMIN",
      status: "ACTIVE",
    });
    userAId = String(userA._id);
    userBId = String(userB._id);

    const movie = await MovieModel.create({
      title: `__test_P14_Movie_${ts}`,
      slug: `test-p14-movie-${ts}`,
      synopsis: "Phase 14 integration test movie synopsis.",
      runtime: 120,
      originCountryId: countryId,
      originalLanguage: "en",
      genreIds: [genreId],
      productionType: "THEATRICAL",
      primaryReleaseDate: new Date("2026-04-01T00:00:00Z"),
      globalReleaseStatus: "NOW_SHOWING",
      publicationStatus: "PUBLISHED",
    });
    movieId = String(movie._id);

    // 1. Watchlist lifecycle
    const added = await toggleWatchlist(userAId, movieId);
    assert.equal(added.inWatchlist, true);
    assert.equal(added.status, "PLAN_TO_WATCH");

    const checked = await checkWatchlistStatus(userAId, movieId);
    assert.equal(checked.inWatchlist, true);

    const switched = await toggleWatchlist(userAId, movieId, {
      status: "WATCHED",
    });
    assert.equal(switched.status, "WATCHED");

    const list = await listUserWatchlist(userAId, { status: "WATCHED" });
    assert.equal(list.length, 1);

    const removed = await toggleWatchlist(userAId, movieId);
    assert.equal(removed.inWatchlist, false);

    // 2. Ratings + Atomic Aggregate Consistency
    await upsertRating(userAId, movieId, 9);
    const r2 = await upsertRating(userBId, movieId, 7);
    assert.equal(r2.ratingSum, 16);
    assert.equal(r2.ratingCount, 2);
    assert.equal(r2.averageRating, 8);

    const rUpd = await upsertRating(userAId, movieId, 10);
    assert.equal(rUpd.ratingSum, 17);
    assert.equal(rUpd.averageRating, 8.5);

    const rDel = await deleteRating(userBId, movieId);
    assert.equal(rDel.ratingCount, 1);
    assert.equal(rDel.averageRating, 10);

    const summary = await getMovieRatingSummary(movieId, userAId);
    assert.equal(summary.userRating, 10);
    assert.equal(summary.distribution[10], 1);

    // 3. Independent Reviews + Reporting + Moderation
    // Delete userA's rating first to prove review works completely independently
    await deleteRating(userAId, movieId);

    const rev = await createReview(userAId, {
      movieId,
      title: "Great cinematography",
      content: "Stunning visual storytelling from start to finish.",
      isSpoiler: false,
    });
    assert.ok(rev);
    const revId = String(rev._id);

    await assert.rejects(
      () => updateOwnReview(userBId, revId, { content: "Hacked edit" }),
      (err: unknown) => err instanceof ReviewServiceError && err.statusCode === 403
    );

    await reportReview(revId);
    await reportReview(revId);
    const thirdReport = await reportReview(revId);
    assert.equal(thirdReport.status, "FLAGGED");

    const moderated = await moderateReview(userBId, revId, "REMOVED");
    assert.equal(moderated?.status, "REMOVED");

    const pubReviews = await listMovieReviews(movieId);
    assert.equal(pubReviews.items.length, 0);

    const logs = await AuditLogModel.find({
      entityType: "REVIEW",
      entityId: revId,
    }).lean();
    assert.equal(logs.length, 1);
    auditIds.push(String(logs[0]._id));

    console.log("ALL PHASE 14 BACKEND TESTS PASSED");
  } finally {
    if (movieId) {
      await WatchlistModel.deleteMany({ movieId }).catch(() => {});
      await RatingModel.deleteMany({ movieId }).catch(() => {});
      await ReviewModel.deleteMany({ movieId }).catch(() => {});
      await MovieModel.findByIdAndDelete(movieId).catch(() => {});
    }
    if (auditIds.length) {
      await AuditLogModel.deleteMany({ _id: { $in: auditIds } }).catch(() => {});
    }
    const uIds = [userAId, userBId].filter(Boolean);
    if (uIds.length) await UserModel.deleteMany({ _id: { $in: uIds } }).catch(() => {});
    if (genreId) await MasterDataModel.findByIdAndDelete(genreId).catch(() => {});
    if (countryId) await CountryModel.findByIdAndDelete(countryId).catch(() => {});
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
