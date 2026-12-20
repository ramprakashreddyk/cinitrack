import { z } from "zod";
import {
  objectIdSchema,
  optionalObjectIdSchema,
  optionalSafeUrlSchema,
  safeUrlSchema,
} from "./common.schema";

export const publicationStatusEnum = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);

export const globalReleaseStatusEnum = z.enum([
  "PLANNED",
  "UPCOMING",
  "NOW_SHOWING",
  "RELEASED",
  "POSTPONED",
  "CANCELLED",
]);

export const productionTypeEnum = z.enum([
  "THEATRICAL",
  "DIGITAL_STREAMING",
  "FESTIVAL_PREMIERE",
  "PHYSICAL_MEDIA",
  "HYBRID",
]);

export const boxOfficeVerdictEnum = z.enum([
  "BLOCKBUSTER",
  "SUPER_HIT",
  "HIT",
  "AVERAGE",
  "FLOP",
]);

export const movieDepartmentEnum = z.enum([
  "DIRECTING",
  "WRITING",
  "PRODUCTION",
  "ACTING",
  "CAMERA",
  "EDITING",
  "MUSIC",
  "CREW",
]);

export const movieReleaseTypeEnum = z.enum([
  "THEATRICAL",
  "DIGITAL_STREAMING",
  "FESTIVAL_PREMIERE",
  "PHYSICAL_MEDIA",
]);

export const movieSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, { message: "Movie title is required" })
    .max(200),
  originalTitle: z.string().trim().max(200).nullable().optional(),
  tagline: z.string().trim().max(300).nullable().optional(),
  shortDescription: z.string().trim().max(1000).nullable().optional(),
  synopsis: z
    .string()
    .trim()
    .min(10, { message: "Synopsis must be at least 10 characters" })
    .max(10000),
  runtime: z.coerce
    .number()
    .int()
    .positive({ message: "Runtime must be a positive integer in minutes" })
    .max(1440),
  originCountryId: objectIdSchema,
  filmIndustryId: optionalObjectIdSchema,
  originalLanguage: z
    .string()
    .trim()
    .min(2)
    .max(10)
    .toLowerCase(),
  availableLanguages: z.array(z.string().trim().toLowerCase()).default([]),
  genreIds: z
    .array(objectIdSchema)
    .min(1, { message: "At least one genre must be selected" }),
  productionCompanyIds: z.array(objectIdSchema).default([]),
  productionType: productionTypeEnum.default("THEATRICAL"),

  // Media URLs (Free tier manual HTTPS links)
  posterUrl: optionalSafeUrlSchema,
  bannerUrl: optionalSafeUrlSchema,
  galleryUrls: z.array(safeUrlSchema).default([]),
  trailerUrl: optionalSafeUrlSchema,
  teaserUrl: optionalSafeUrlSchema,

  // Global Fallback Release Info
  primaryReleaseDate: z.coerce.date().nullable().optional(),
  globalReleaseStatus: globalReleaseStatusEnum.default("PLANNED"),
  publicationStatus: publicationStatusEnum.default("DRAFT"),
  festivalBucketId: optionalObjectIdSchema,

  // Budget & Box Office (optional; recovery % is computed, never stored)
  budget: z.coerce.number().min(0).nullable().optional(),
  grossCollection: z.coerce.number().min(0).nullable().optional(),
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .length(3, { message: "Currency must be a 3-letter ISO code" })
    .default("USD"),
  boxOfficeVerdict: boxOfficeVerdictEnum.nullable().optional(),

  // SEO
  seoTitle: z.string().trim().max(100).nullable().optional(),
  seoDescription: z.string().trim().max(200).nullable().optional(),
});

const movieReleaseBaseSchema = z.object({
  movieId: objectIdSchema,
  countryId: objectIdSchema,
  releaseType: movieReleaseTypeEnum,
  releaseStatus: z.string().trim().min(1, { message: "Release status is required" }),
  releaseDate: z.coerce.date().nullable().optional(),
  releaseDatePrecision: z
    .enum(["EXACT", "MONTH", "QUARTER", "YEAR", "TBD"])
    .default("EXACT"),
  expectedReleaseWindow: z.string().trim().max(100).nullable().optional(),
  certification: z.string().trim().max(30).nullable().optional(),
  distributorId: optionalObjectIdSchema,
  streamingPlatform: z.string().trim().max(100).nullable().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
});

function withDatePrecisionRefinement<T extends z.ZodObject<z.ZodRawShape>>(schema: T) {
  return schema.refine(
    (data) => {
      if (data.releaseDatePrecision === "EXACT" || data.releaseDatePrecision === "MONTH") {
        return !!data.releaseDate;
      }
      return true;
    },
    {
      message: "A release date is required when precision is EXACT or MONTH",
      path: ["releaseDate"],
    }
  );
}

export const movieReleaseSchema = withDatePrecisionRefinement(movieReleaseBaseSchema);

/** movieId comes from the URL for nested release routes. */
export const movieReleaseBodySchema = withDatePrecisionRefinement(
  movieReleaseBaseSchema.omit({ movieId: true })
);

export const publicationStatusUpdateSchema = z.object({
  publicationStatus: publicationStatusEnum,
});

export const movieCreditSchema = z.object({
  movieId: objectIdSchema,
  personId: objectIdSchema,
  department: movieDepartmentEnum,
  role: z.string().trim().min(1, { message: "Role is required" }).max(100),
  characterName: z.string().trim().max(150).nullable().optional(),
  billingOrder: z.coerce.number().int().min(0).default(0),
  isLead: z.boolean().default(false),
});

export const movieCreditBodySchema = movieCreditSchema.omit({ movieId: true });

export const batchMovieCreditsSchema = z.object({
  credits: z.array(movieCreditBodySchema),
});

export const catalogStatusEnum = z.enum([
  "all",
  "now-showing",
  "upcoming",
  "released",
]);

export const catalogSortEnum = z.enum([
  "newest",
  "oldest",
  "rating",
  "title_asc",
  "title_desc",
  "collection",
]);

export const catalogQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(20),
  search: z.string().trim().max(150).optional(),
  status: catalogStatusEnum.default("all"),
  genres: z.array(objectIdSchema).default([]),
  countryId: objectIdSchema.optional(),
  industryId: objectIdSchema.optional(),
  originalLanguage: z.string().trim().toLowerCase().max(10).optional(),
  year: z.coerce.number().int().min(1888).max(2100).optional(),
  yearFrom: z.coerce.number().int().min(1888).max(2100).optional(),
  yearTo: z.coerce.number().int().min(1888).max(2100).optional(),
  productionType: productionTypeEnum.optional(),
  personId: objectIdSchema.optional(),
  department: movieDepartmentEnum.optional(),
  companyId: objectIdSchema.optional(),
  sort: catalogSortEnum.default("newest"),
});

export const releaseBucketSchema = z
  .object({
    name: z.string().trim().min(2, "Name is required").max(100),
    tagline: z.string().trim().max(200).nullable().optional(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    accentColor: z
      .enum(["AMBER", "EMERALD", "SKY", "VIOLET", "ROSE"])
      .default("AMBER"),
    isActive: z.boolean().default(true),
    displayOrder: z.coerce.number().int().min(0).default(0),
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: "End date must be on or after start date",
    path: ["endDate"],
  });

export type MovieInput = z.infer<typeof movieSchema>;
export type MovieReleaseInput = z.infer<typeof movieReleaseSchema>;
export type MovieCreditInput = z.infer<typeof movieCreditSchema>;
export type MovieCreditBodyInput = z.infer<typeof movieCreditBodySchema>;
export type CatalogQueryInput = z.infer<typeof catalogQuerySchema>;
