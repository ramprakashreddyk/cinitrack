import { z } from "zod";

/**
 * Permissive yet safe HTTP/HTTPS URL validator
 * Supports query parameters, CDN signatures, tokens, and does NOT require a static file extension.
 */
export const safeUrlSchema = z
  .string()
  .trim()
  .refine(
    (url) => {
      if (!url) return true;
      try {
        const parsed = new URL(url);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid HTTP or HTTPS URL" }
  );

export const optionalSafeUrlSchema = safeUrlSchema.nullable().optional();

/**
 * 24-character hex MongoDB ObjectId validator
 */
export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, { message: "Invalid ID format" });

export const optionalObjectIdSchema = objectIdSchema.nullable().optional();

/**
 * Standard query pagination schema
 */
export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().trim().optional(),
  sortBy: z.string().trim().optional(),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});
