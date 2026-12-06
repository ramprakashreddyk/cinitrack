/**
 * Global Countries Registry Types
 */

export interface Country {
  _id: string;
  code: string; // ISO 3166-1 alpha-2 code e.g. "US", "IN", "GB", "FR"
  name: string; // e.g. "United States", "India", "United Kingdom"
  continent: string; // e.g. "North America", "Asia", "Europe"
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
