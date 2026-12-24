import { Schema, model, models, type HydratedDocument } from "mongoose";

export interface PersonAttributes {
  name: string;
}

export type PersonDocument = HydratedDocument<PersonAttributes>;

const personSchema = new Schema<PersonAttributes>(
  { name: { type: String, required: true, trim: true } },
  { timestamps: true }
);

personSchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

export const PersonModel =
  models.BoxOfficePerson ||
  model<PersonAttributes>("BoxOfficePerson", personSchema, "boxoffice_people");
