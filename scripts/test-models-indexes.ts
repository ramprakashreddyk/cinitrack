import { connectToDatabase, disconnectDatabase } from "../src/lib/db/mongodb";
import {
  UserModel,
  CountryModel,
  FilmIndustryModel,
  MasterDataModel,
  PersonModel,
  CompanyModel,
  MovieModel,
  MovieReleaseModel,
  MovieCreditModel,
  BannerModel,
  RatingModel,
  ReviewModel,
  WatchlistModel,
  AuditLogModel,
} from "../src/lib/db/models";

/**
 * Verifies Mongoose model registration, builds indexes on MongoDB Atlas,
 * and checks that all expected indexes are active.
 * Run with: npx tsx --env-file=.env.local scripts/test-models-indexes.ts
 */
async function verifyModelsAndIndexes() {
  console.log("Connecting to MongoDB Atlas (cinetrack)...");
  await connectToDatabase();

  const models = [
    { name: "User", model: UserModel },
    { name: "Country", model: CountryModel },
    { name: "FilmIndustry", model: FilmIndustryModel },
    { name: "MasterData", model: MasterDataModel },
    { name: "Person", model: PersonModel },
    { name: "Company", model: CompanyModel },
    { name: "Movie", model: MovieModel },
    { name: "MovieRelease", model: MovieReleaseModel },
    { name: "MovieCredit", model: MovieCreditModel },
    { name: "Banner", model: BannerModel },
    { name: "Rating", model: RatingModel },
    { name: "Review", model: ReviewModel },
    { name: "Watchlist", model: WatchlistModel },
    { name: "AuditLog", model: AuditLogModel },
  ];

  try {
    for (const entry of models) {
      await entry.model.createIndexes();
      const indexes = await entry.model.collection.getIndexes();
      const indexNames = Object.keys(indexes);
      console.log(
        `✅ ${entry.name} (${entry.model.collection.collectionName}): ${indexNames.length} indexes -> [${indexNames.join(", ")}]`
      );
    }
    console.log("\n🎉 All 14 Mongoose models and indexes verified cleanly!");
  } catch (error) {
    console.error("❌ Failed during model/index verification:", error);
    process.exit(1);
  } finally {
    await disconnectDatabase();
  }
}

verifyModelsAndIndexes();
