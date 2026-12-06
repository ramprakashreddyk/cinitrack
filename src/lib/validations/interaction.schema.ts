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

export type BannerInput = z.infer<typeof bannerSchema>;
export type RatingInput = z.infer<typeof ratingSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
export type WatchlistInput = z.infer<typeof watchlistSchema>;
