/**
 * Master Data & Global Taxonomy Types
 */

export type MasterDataType =
  | "GENRE"
  | "LANGUAGE"
  | "CERTIFICATION"
  | "PRODUCTION_TYPE";

export interface MasterDataItem {
  _id: string;
  type: MasterDataType;
  code: string; // URL-safe unique code e.g. "sci-fi", "hi", "en", "pg-13"
  name: string; // Display label e.g. "Science Fiction", "Hindi", "English", "PG-13"
  description?: string | null;
  countryId?: string | null; // For region-specific certifications (e.g. CBFC for India, MPAA for US)
  isActive: boolean;
  displayOrder?: number;
  createdAt: Date;
  updatedAt: Date;
}
