import { Schema, model, models, type HydratedDocument } from "mongoose";

export interface ProductionHouseAttributes {
  name: string;
}

export type ProductionHouseDocument = HydratedDocument<ProductionHouseAttributes>;

const productionHouseSchema = new Schema<ProductionHouseAttributes>(
  { name: { type: String, required: true, trim: true } },
  { timestamps: true }
);

productionHouseSchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

export const ProductionHouseModel =
  models.BoxOfficeProductionHouse ||
  model<ProductionHouseAttributes>(
    "BoxOfficeProductionHouse",
    productionHouseSchema,
    "boxoffice_production_houses"
  );
