import { z } from "zod";
import { objectIdSchema, optionalObjectIdSchema } from "./common.schema";

export const countrySchema = z.object({
  code: z
    .string()
    .trim()
    .length(2, { message: "Country code must be 2 characters (ISO 3166-1 alpha-2)" })
    .toUpperCase(),
  name: z
    .string()
    .trim()
    .min(2, { message: "Country name must be at least 2 characters" })
    .max(100),
  continent: z
    .string()
    .trim()
    .min(2, { message: "Continent is required" })
    .max(50),
  isActive: z.boolean().default(true),
});

export const filmIndustrySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Film industry name must be at least 2 characters" })
    .max(100),
  countryId: objectIdSchema,
  description: z.string().trim().max(500).nullable().optional(),
  isActive: z.boolean().default(true),
});

export const masterDataSchema = z.object({
  type: z.enum(["GENRE", "LANGUAGE", "CERTIFICATION", "PRODUCTION_TYPE"]),
  code: z
    .string()
    .trim()
    .min(1, { message: "Code is required" })
    .max(50)
    .toLowerCase(),
  name: z
    .string()
    .trim()
    .min(1, { message: "Name is required" })
    .max(100),
  description: z.string().trim().max(500).nullable().optional(),
  countryId: optionalObjectIdSchema,
  displayOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export type CountryInput = z.infer<typeof countrySchema>;
export type FilmIndustryInput = z.infer<typeof filmIndustrySchema>;
export type MasterDataInput = z.infer<typeof masterDataSchema>;
