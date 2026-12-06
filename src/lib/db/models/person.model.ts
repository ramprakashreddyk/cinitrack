import mongoose, { Schema, Document, Model, Types } from "mongoose";
import type { PersonProfession, PersonSocialLinks } from "@/types";

export interface IPersonDocument extends Document {
  name: string;
  originalName?: string | null;
  biography?: string | null;
  dateOfBirth?: Date | null;
  dateOfDeath?: Date | null;
  countryId: Types.ObjectId;
  professions: PersonProfession[];
  profileImageUrl?: string | null;
  socialLinks?: PersonSocialLinks;
  createdAt: Date;
  updatedAt: Date;
}

const PersonSchema = new Schema<IPersonDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 150 },
    originalName: { type: String, default: null, trim: true, maxlength: 150 },
    biography: { type: String, default: null, maxlength: 10000 },
    dateOfBirth: { type: Date, default: null },
    dateOfDeath: { type: Date, default: null },
    countryId: {
      type: Schema.Types.ObjectId,
      ref: "Country",
      required: true,
    },
    professions: {
      type: [String],
      enum: [
        "ACTOR",
        "ACTRESS",
        "DIRECTOR",
        "PRODUCER",
        "WRITER",
        "CINEMATOGRAPHER",
        "EDITOR",
        "MUSIC_DIRECTOR",
        "CREW",
      ],
      required: true,
      validate: {
        validator: (v: string[]) => Array.isArray(v) && v.length > 0,
        message: "At least one profession is required",
      },
    },
    profileImageUrl: { type: String, default: null },
    socialLinks: {
      twitter: { type: String, default: null },
      instagram: { type: String, default: null },
      facebook: { type: String, default: null },
      imdb: { type: String, default: null },
      website: { type: String, default: null },
    },
  },
  {
    timestamps: true,
    collection: "people",
  }
);

PersonSchema.index({ name: "text", originalName: "text" });
PersonSchema.index({ countryId: 1 });
PersonSchema.index({ professions: 1 });

export const PersonModel: Model<IPersonDocument> =
  mongoose.models.Person ||
  mongoose.model<IPersonDocument>("Person", PersonSchema);
