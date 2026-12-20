import { connectToDatabase, disconnectDatabase } from "../src/lib/db/mongodb";
import {
  CountryModel,
  FilmIndustryModel,
  MasterDataModel,
} from "../src/lib/db/models";

const COUNTRIES = [
  { code: "US", name: "United States", continent: "North America" },
  { code: "IN", name: "India", continent: "Asia" },
  { code: "GB", name: "United Kingdom", continent: "Europe" },
  { code: "KR", name: "South Korea", continent: "Asia" },
  { code: "JP", name: "Japan", continent: "Asia" },
  { code: "FR", name: "France", continent: "Europe" },
  { code: "NG", name: "Nigeria", continent: "Africa" },
  { code: "DE", name: "Germany", continent: "Europe" },
  { code: "IT", name: "Italy", continent: "Europe" },
  { code: "ES", name: "Spain", continent: "Europe" },
  { code: "CA", name: "Canada", continent: "North America" },
  { code: "AU", name: "Australia", continent: "Oceania" },
  { code: "CN", name: "China", continent: "Asia" },
  { code: "HK", name: "Hong Kong", continent: "Asia" },
  { code: "TW", name: "Taiwan", continent: "Asia" },
  { code: "MX", name: "Mexico", continent: "North America" },
  { code: "BR", name: "Brazil", continent: "South America" },
  { code: "AR", name: "Argentina", continent: "South America" },
  { code: "SE", name: "Sweden", continent: "Europe" },
  { code: "DK", name: "Denmark", continent: "Europe" },
  { code: "NO", name: "Norway", continent: "Europe" },
  { code: "IE", name: "Ireland", continent: "Europe" },
  { code: "PL", name: "Poland", continent: "Europe" },
  { code: "TR", name: "Turkey", continent: "Asia" },
  { code: "IR", name: "Iran", continent: "Asia" },
  { code: "EG", name: "Egypt", continent: "Africa" },
  { code: "ZA", name: "South Africa", continent: "Africa" },
  { code: "TH", name: "Thailand", continent: "Asia" },
  { code: "ID", name: "Indonesia", continent: "Asia" },
  { code: "PH", name: "Philippines", continent: "Asia" },
  { code: "NZ", name: "New Zealand", continent: "Oceania" },
  { code: "BE", name: "Belgium", continent: "Europe" },
  { code: "NL", name: "Netherlands", continent: "Europe" },
  { code: "CH", name: "Switzerland", continent: "Europe" },
  { code: "AT", name: "Austria", continent: "Europe" },
  { code: "PT", name: "Portugal", continent: "Europe" },
];

const FILM_INDUSTRIES = [
  { name: "Hollywood", countryCode: "US", description: "Mainstream American studio cinema" },
  { name: "American Independent", countryCode: "US", description: "US independent and festival cinema" },
  { name: "Bollywood", countryCode: "IN", description: "Hindi-language cinema based in Mumbai" },
  { name: "Tollywood", countryCode: "IN", description: "Telugu-language cinema based in Hyderabad" },
  { name: "Kollywood", countryCode: "IN", description: "Tamil-language cinema based in Chennai" },
  { name: "Mollywood", countryCode: "IN", description: "Malayalam-language cinema based in Kerala" },
  { name: "Sandalwood", countryCode: "IN", description: "Kannada-language cinema based in Bengaluru" },
  { name: "Chungmuro", countryCode: "KR", description: "South Korean cinema industry" },
  { name: "Japanese Cinema", countryCode: "JP", description: "Live-action and anime cinema of Japan" },
  { name: "Nollywood", countryCode: "NG", description: "Nigerian cinema industry" },
  { name: "British Cinema", countryCode: "GB", description: "United Kingdom film industry" },
  { name: "French Cinema", countryCode: "FR", description: "Cinema of France and Francophone co-productions" },
  { name: "Hong Kong Cinema", countryCode: "HK", description: "Cantonese and martial arts cinema of Hong Kong" },
];

const GENRES = [
  { code: "action", name: "Action" },
  { code: "adventure", name: "Adventure" },
  { code: "animation", name: "Animation" },
  { code: "biography", name: "Biography" },
  { code: "comedy", name: "Comedy" },
  { code: "crime", name: "Crime" },
  { code: "documentary", name: "Documentary" },
  { code: "drama", name: "Drama" },
  { code: "family", name: "Family" },
  { code: "fantasy", name: "Fantasy" },
  { code: "film-noir", name: "Film Noir" },
  { code: "history", name: "History" },
  { code: "horror", name: "Horror" },
  { code: "music", name: "Music" },
  { code: "musical", name: "Musical" },
  { code: "mystery", name: "Mystery" },
  { code: "romance", name: "Romance" },
  { code: "sci-fi", name: "Science Fiction" },
  { code: "sport", name: "Sport" },
  { code: "thriller", name: "Thriller" },
  { code: "war", name: "War" },
  { code: "western", name: "Western" },
];

const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "hi", name: "Hindi" },
  { code: "te", name: "Telugu" },
  { code: "ta", name: "Tamil" },
  { code: "ml", name: "Malayalam" },
  { code: "kn", name: "Kannada" },
  { code: "ko", name: "Korean" },
  { code: "ja", name: "Japanese" },
  { code: "fr", name: "French" },
  { code: "es", name: "Spanish" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "zh", name: "Mandarin" },
  { code: "yue", name: "Cantonese" },
  { code: "pt", name: "Portuguese" },
  { code: "ar", name: "Arabic" },
  { code: "yo", name: "Yoruba" },
  { code: "ig", name: "Igbo" },
  { code: "ha", name: "Hausa" },
  { code: "fa", name: "Persian" },
  { code: "tr", name: "Turkish" },
  { code: "sv", name: "Swedish" },
  { code: "da", name: "Danish" },
  { code: "pl", name: "Polish" },
  { code: "th", name: "Thai" },
  { code: "id", name: "Indonesian" },
];

const CERTIFICATIONS = [
  // US (MPAA)
  { code: "us-g", name: "G", countryCode: "US", description: "General Audiences (MPAA)" },
  { code: "us-pg", name: "PG", countryCode: "US", description: "Parental Guidance Suggested (MPAA)" },
  { code: "us-pg-13", name: "PG-13", countryCode: "US", description: "Parents Strongly Cautioned (MPAA)" },
  { code: "us-r", name: "R", countryCode: "US", description: "Restricted (MPAA)" },
  { code: "us-nc-17", name: "NC-17", countryCode: "US", description: "Adults Only (MPAA)" },
  // India (CBFC)
  { code: "in-u", name: "U", countryCode: "IN", description: "Unrestricted Public Exhibition (CBFC)" },
  { code: "in-ua-7", name: "U/A 7+", countryCode: "IN", description: "Parental Guidance for children under 7 (CBFC)" },
  { code: "in-ua-13", name: "U/A 13+", countryCode: "IN", description: "Parental Guidance for children under 13 (CBFC)" },
  { code: "in-ua-16", name: "U/A 16+", countryCode: "IN", description: "Parental Guidance for children under 16 (CBFC)" },
  { code: "in-a", name: "A", countryCode: "IN", description: "Restricted to Adults (CBFC)" },
  // UK (BBFC)
  { code: "gb-u", name: "U", countryCode: "GB", description: "Universal (BBFC)" },
  { code: "gb-pg", name: "PG", countryCode: "GB", description: "Parental Guidance (BBFC)" },
  { code: "gb-12a", name: "12A", countryCode: "GB", description: "Cinema release suitable for 12+ (BBFC)" },
  { code: "gb-15", name: "15", countryCode: "GB", description: "Suitable only for 15 years and over (BBFC)" },
  { code: "gb-18", name: "18", countryCode: "GB", description: "Suitable only for adults (BBFC)" },
  // Japan (EIRIN)
  { code: "jp-g", name: "G", countryCode: "JP", description: "General (EIRIN)" },
  { code: "jp-pg12", name: "PG12", countryCode: "JP", description: "Parental Guidance under 12 (EIRIN)" },
  { code: "jp-r15", name: "R15+", countryCode: "JP", description: "15 and older (EIRIN)" },
  { code: "jp-r18", name: "R18+", countryCode: "JP", description: "18 and older (EIRIN)" },
];

const PRODUCTION_TYPES = [
  { code: "theatrical", name: "Theatrical" },
  { code: "digital_streaming", name: "Direct-to-Digital / OTT" },
  { code: "festival_premiere", name: "Festival Premiere" },
  { code: "physical_media", name: "Physical Media" },
  { code: "hybrid", name: "Hybrid" },
];

async function seedMasterData() {
  console.log("Connecting to MongoDB Atlas (cinetrack)...");
  await connectToDatabase();

  try {
    // 1. Seed Countries
    await CountryModel.bulkWrite(
      COUNTRIES.map((c) => ({
        updateOne: {
          filter: { code: c.code },
          update: { $set: { ...c, isActive: true } },
          upsert: true,
        },
      }))
    );

    const countryDocs = await CountryModel.find({}).lean();
    const countryMap = new Map(
      countryDocs.map((c) => [c.code, c._id])
    );
    console.log(`✅ Seeded/verified ${COUNTRIES.length} countries.`);

    // 2. Seed Film Industries (linked to Country._id)
    const industryOps = FILM_INDUSTRIES.flatMap((ind) => {
      const countryId = countryMap.get(ind.countryCode);
      if (!countryId) return [];
      return [
        {
          updateOne: {
            filter: { name: ind.name },
            update: {
              $set: {
                name: ind.name,
                countryId,
                description: ind.description,
                isActive: true,
              },
            },
            upsert: true,
          },
        },
      ];
    });
    if (industryOps.length > 0) {
      await FilmIndustryModel.bulkWrite(industryOps);
    }
    console.log(`✅ Seeded/verified ${industryOps.length} film industries.`);

    // 3. Seed Genres, Languages, Certifications, Production Types
    const masterOps = [
      ...GENRES.map((g, idx) => ({
        updateOne: {
          filter: { type: "GENRE" as const, code: g.code },
          update: {
            $set: {
              type: "GENRE" as const,
              code: g.code,
              name: g.name,
              displayOrder: idx + 1,
              isActive: true,
            },
          },
          upsert: true,
        },
      })),
      ...LANGUAGES.map((l, idx) => ({
        updateOne: {
          filter: { type: "LANGUAGE" as const, code: l.code },
          update: {
            $set: {
              type: "LANGUAGE" as const,
              code: l.code,
              name: l.name,
              displayOrder: idx + 1,
              isActive: true,
            },
          },
          upsert: true,
        },
      })),
      ...CERTIFICATIONS.map((c, idx) => ({
        updateOne: {
          filter: { type: "CERTIFICATION" as const, code: c.code },
          update: {
            $set: {
              type: "CERTIFICATION" as const,
              code: c.code,
              name: c.name,
              description: c.description,
              countryId: countryMap.get(c.countryCode) ?? null,
              displayOrder: idx + 1,
              isActive: true,
            },
          },
          upsert: true,
        },
      })),
      ...PRODUCTION_TYPES.map((p, idx) => ({
        updateOne: {
          filter: { type: "PRODUCTION_TYPE" as const, code: p.code },
          update: {
            $set: {
              type: "PRODUCTION_TYPE" as const,
              code: p.code,
              name: p.name,
              displayOrder: idx + 1,
              isActive: true,
            },
          },
          upsert: true,
        },
      })),
    ];

    await MasterDataModel.bulkWrite(masterOps);
    console.log(
      `✅ Seeded/verified ${GENRES.length} genres, ${LANGUAGES.length} languages, ${CERTIFICATIONS.length} certifications, and ${PRODUCTION_TYPES.length} production types.`
    );
    console.log("\n🎉 Master Data seed completed cleanly!");
  } catch (error) {
    console.error("❌ Master Data seed failed:", error);
    process.exit(1);
  } finally {
    await disconnectDatabase();
  }
}

seedMasterData();
