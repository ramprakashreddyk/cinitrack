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
  productionType: productionTypeEnum.default("THEATRICAL"),

  // Media URLs (Free tier manual HTTPS links)
  posterUrl: optionalSafeUrlSchema,
  bannerUrl: optionalSafeUrlSchema,
  galleryUrls: z.array(safeUrlSchema).default([]),
  trailerUrl: optionalSafeUrlSchema,
  teaserUrl: optionalSafeUrlSchema,

  // Global Fallback Release Info
  primaryReleaseDate: z.coerce.date(),
  globalReleaseStatus: globalReleaseStatusEnum.default("PLANNED"),
  publicationStatus: publicationStatusEnum.default("DRAFT"),

  // SEO
  seoTitle: z.string().trim().max(100).nullable().optional(),
  seoDescription: z.string().trim().max(200).nullable().optional(),
});

export const movieReleaseSchema = z.object({
  movieId: objectIdSchema,
  countryId: objectIdSchema,
  releaseType: movieReleaseTypeEnum,
  releaseStatus: z.string().trim().min(1, { message: "Release status is required" }),
  releaseDate: z.coerce.date(),
  certification: z.string().trim().max(30).nullable().optional(),
  distributorId: optionalObjectIdSchema,
  streamingPlatform: z.string().trim().max(100).nullable().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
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

export type MovieInput = z.infer<typeof movieSchema>;
export type MovieReleaseInput = z.infer<typeof movieReleaseSchema>;
export type MovieCreditInput = z.infer<typeof movieCreditSchema>;
