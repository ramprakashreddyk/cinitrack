/**
 * Unified Company Types (Production Houses & Distribution Companies)
 */

export type CompanyType = "PRODUCTION" | "DISTRIBUTION" | "BOTH";

export interface Company {
  _id: string;
  name: string;
  type: CompanyType;
  countryId: string; // Foreign key referencing Country._id
  foundedYear?: number | null;
  description?: string | null;
  websiteUrl?: string | null;
  logoUrl?: string | null; // Manual HTTPS logo URL
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
