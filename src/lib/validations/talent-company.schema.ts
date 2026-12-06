import { z } from "zod";
import { objectIdSchema, optionalSafeUrlSchema } from "./common.schema";

export const personProfessionEnum = z.enum([
  "ACTOR",
  "ACTRESS",
  "DIRECTOR",
  "PRODUCER",
  "WRITER",
  "CINEMATOGRAPHER",
  "EDITOR",
  "MUSIC_DIRECTOR",
  "CREW",
]);

export const personSocialLinksSchema = z.object({
  twitter: optionalSafeUrlSchema,
  instagram: optionalSafeUrlSchema,
  facebook: optionalSafeUrlSchema,
  imdb: optionalSafeUrlSchema,
  website: optionalSafeUrlSchema,
});

export const personSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Person name must be at least 2 characters" })
    .max(150),
  originalName: z.string().trim().max(150).nullable().optional(),
  biography: z.string().trim().max(10000).nullable().optional(),
  dateOfBirth: z.coerce.date().nullable().optional(),
  dateOfDeath: z.coerce.date().nullable().optional(),
  countryId: objectIdSchema,
  professions: z
    .array(personProfessionEnum)
    .min(1, { message: "At least one profession must be selected" }),
  profileImageUrl: optionalSafeUrlSchema,
  socialLinks: personSocialLinksSchema.optional(),
});

export const companyTypeEnum = z.enum(["PRODUCTION", "DISTRIBUTION", "BOTH"]);

export const companySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Company name must be at least 2 characters" })
    .max(150),
  type: companyTypeEnum,
  countryId: objectIdSchema,
  foundedYear: z.coerce
    .number()
    .int()
    .min(1800)
    .max(new Date().getFullYear() + 1)
    .nullable()
    .optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  websiteUrl: optionalSafeUrlSchema,
  logoUrl: optionalSafeUrlSchema,
  isActive: z.boolean().default(true),
});

export type PersonInput = z.infer<typeof personSchema>;
export type CompanyInput = z.infer<typeof companySchema>;
