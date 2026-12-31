import { Schema, model, models, type HydratedDocument } from "mongoose";

export interface PersonAttributes {
  name: string;
  photoUrl?: string | null;
  tmdbPersonId?: number | null;
  bio?: string | null;
}

export type PersonDocument = HydratedDocument<PersonAttributes>;

const personSchema = new Schema<PersonAttributes>(
  {
    name: { type: String, required: true, trim: true },
    photoUrl: { type: String, default: null },
    tmdbPersonId: { type: Number, default: null },
    bio: { type: String, default: null },
  },
  { timestamps: true }
);

personSchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

if (models.BoxOfficePerson && !models.BoxOfficePerson.schema.path("photoUrl")) {
  delete models.BoxOfficePerson;
}

export const PersonModel =
  models.BoxOfficePerson ||
  model<PersonAttributes>("BoxOfficePerson", personSchema, "boxoffice_people");
