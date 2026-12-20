import { z } from "zod";
import { objectIdSchema, optionalObjectIdSchema, optionalSafeUrlSchema, safeUrlSchema } from "./common.schema";

export const bannerSchema = z.object({
  title: z.string().trim().min(1, { message: "Banner title is required" }).max(150),
  subtitle: z.string().trim().max(250).nullable().optional(),
  desktopImageUrl: safeUrlSchema,
  mobileImageUrl: optionalSafeUrlSchema,
  movieId: optionalObjectIdSchema,
  ctaLabel: z.string().trim().max(50).nullable().optional(),
  ctaLink: optionalSafeUrlSchema,
  displayOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
  startDate: z.coerce.date().nullable().optional(),
  endDate: z.coerce.date().nullable().optional(),
});

export const ratingSchema = z.object({
  movieId: objectIdSchema,
  score: z.coerce
    .number()
    .int({ message: "Rating score must be an integer" })
    .min(1, { message: "Rating score must be at least 1" })
    .max(10, { message: "Rating score cannot exceed 10" }),
});

export const reviewSchema = z.object({
  movieId: objectIdSchema,
  title: z.string().trim().max(150).nullable().optional(),
  content: z
    .string()
    .trim()
    .min(10, { message: "Review content must be at least 10 characters" })
    .max(5000, { message: "Review content cannot exceed 5000 characters" }),
  isSpoiler: z.boolean().default(false),
});

export const watchlistSchema = z.object({
  movieId: objectIdSchema,
  status: z.enum(["PLAN_TO_WATCH", "WATCHED"]).default("PLAN_TO_WATCH"),
});

export const bannerReorderSchema = z.object({
  orderedIds: z
    .array(objectIdSchema)
    .min(1, { message: "At least one banner ID is required" }),
});

export const announcementTypeEnum = z.enum([
  "GENERAL",
  "CAST_UPDATE",
  "RELEASE_UPDATE",
  "TRAILER",
  "POSTER",
  "TITLE_CHANGE",
  "CREW_UPDATE",
  "AWARD",
]);

export const movieAnnouncementSchema = z.object({
  movieId: objectIdSchema,
  type: announcementTypeEnum.default("GENERAL"),
  headline: z
    .string()
    .trim()
    .min(1, { message: "Headline is required" })
    .max(300),
  body: z.string().trim().max(5000).nullable().optional(),
  imageUrl: optionalSafeUrlSchema,
  externalLink: optionalSafeUrlSchema,
  isPublished: z.boolean().default(false),
  publishedAt: z.coerce.date().nullable().optional(),
});

/** movieId comes from the URL for nested announcement routes. */
export const movieAnnouncementBodySchema = movieAnnouncementSchema.omit({
  movieId: true,
});

export type BannerInput = z.infer<typeof bannerSchema>;
export type BannerReorderInput = z.infer<typeof bannerReorderSchema>;
export type RatingInput = z.infer<typeof ratingSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type WatchlistInput = z.infer<typeof watchlistSchema>;
export type MovieAnnouncementInput = z.infer<typeof movieAnnouncementSchema>;
export type MovieAnnouncementBodyInput = z.infer<typeof movieAnnouncementBodySchema>;
