import { connectToDatabase } from "@/lib/db/mongodb";
import {
  PersonModel,
  CountryModel,
  MovieCreditModel,
} from "@/lib/db/models";
import type { PersonInput } from "@/lib/validations";
import type { PersonProfession, PaginationMeta } from "@/types";

export class PersonServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export type PersonRoleFilter = "ALL" | "ACTORS" | "DIRECTORS" | "CREW";

const ACTOR_PROFESSIONS: PersonProfession[] = ["ACTOR", "ACTRESS"];
const CREW_PROFESSIONS: PersonProfession[] = [
  "PRODUCER",
  "WRITER",
  "CINEMATOGRAPHER",
  "EDITOR",
  "MUSIC_DIRECTOR",
  "CREW",
];

function roleFilterToProfessions(
  role?: PersonRoleFilter
): PersonProfession[] | undefined {
  if (!role || role === "ALL") return undefined;
  if (role === "ACTORS") return ACTOR_PROFESSIONS;
  if (role === "DIRECTORS") return ["DIRECTOR"];
  return CREW_PROFESSIONS;
}

export async function listPeople(options?: {
  page?: number;
  limit?: number;
  all?: boolean;
  search?: string;
  profession?: PersonProfession;
  roleFilter?: PersonRoleFilter;
  countryId?: string;
}) {
  await connectToDatabase();

  const page = Math.max(1, options?.page ?? 1);
  const limit = options?.all
    ? 0
    : Math.min(100, Math.max(1, options?.limit ?? 20));
  const skip = options?.all ? 0 : (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (options?.profession) {
    filter.professions = options.profession;
  } else {
    const professions = roleFilterToProfessions(options?.roleFilter);
    if (professions) {
      filter.professions = { $in: professions };
    }
  }
  if (options?.countryId) {
    filter.countryId = options.countryId;
  }
  if (options?.search?.trim()) {
    const regex = new RegExp(escapeRegex(options.search.trim()), "i");
    filter.$or = [{ name: regex }, { originalName: regex }];
  }

  let query = PersonModel.find(filter)
    .populate("countryId", "code name")
    .sort({ createdAt: -1, name: 1 });

  if (!options?.all) {
    query = query.skip(skip).limit(limit);
  }

  const [people, total, creditAgg] = await Promise.all([
    query.lean(),
    PersonModel.countDocuments(filter),
    MovieCreditModel.aggregate<{ _id: unknown; count: number }>([
      { $group: { _id: "$personId", count: { $sum: 1 } } },
    ]),
  ]);

  const creditCountMap = new Map(
    creditAgg.filter((r) => r._id).map((r) => [String(r._id), r.count])
  );

  const items = people.map((p) => ({
    ...p,
    creditCount: creditCountMap.get(String(p._id)) ?? 0,
  }));

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const pagination: PaginationMeta = {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };

  return { items, pagination };
}

export async function getPersonRoleCounts(): Promise<
  Record<PersonRoleFilter, number>
> {
  await connectToDatabase();
  const [all, actors, directors, crew] = await Promise.all([
    PersonModel.countDocuments({}),
    PersonModel.countDocuments({ professions: { $in: ACTOR_PROFESSIONS } }),
    PersonModel.countDocuments({ professions: "DIRECTOR" }),
    PersonModel.countDocuments({ professions: { $in: CREW_PROFESSIONS } }),
  ]);
  return { ALL: all, ACTORS: actors, DIRECTORS: directors, CREW: crew };
}

export async function searchPeople(
  query: string,
  limit: number = 15,
  page: number = 1
) {
  await connectToDatabase();
  const trimmed = query.trim();
  const filter = trimmed
    ? {
        $or: [
          { name: new RegExp(escapeRegex(trimmed), "i") },
          { originalName: new RegExp(escapeRegex(trimmed), "i") },
        ],
      }
    : {};

  const skip = Math.max(0, page - 1) * limit;
  const [items, total] = await Promise.all([
    PersonModel.find(filter)
      .select("name originalName professions profileImageUrl countryId")
      .populate("countryId", "code name")
      .sort({ name: 1, _id: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    PersonModel.countDocuments(filter),
  ]);

  return { items, hasMore: skip + items.length < total };
}

export async function getPersonById(id: string) {
  await connectToDatabase();
  const person = await PersonModel.findById(id)
    .populate("countryId", "code name")
    .lean();

  if (!person) {
    throw new PersonServiceError("Person not found", 404);
  }

  const creditCount = await MovieCreditModel.countDocuments({ personId: id });
  return { ...person, creditCount };
}

export async function createPerson(input: PersonInput) {
  await connectToDatabase();

  const countryExists = await CountryModel.exists({ _id: input.countryId });
  if (!countryExists) {
    throw new PersonServiceError("Referenced country does not exist", 404);
  }

  const trimmedName = input.name.trim();
  const dupFilter: Record<string, unknown> = {
    name: new RegExp(`^${escapeRegex(trimmedName)}$`, "i"),
    countryId: input.countryId,
  };
  if (input.dateOfBirth) {
    dupFilter.dateOfBirth = input.dateOfBirth;
  }

  const existing = await PersonModel.findOne(dupFilter).lean();
  if (existing) {
    throw new PersonServiceError(
      `A person named "${trimmedName}" from this country already exists`,
      409
    );
  }

  const created = await PersonModel.create({
    name: trimmedName,
    originalName: input.originalName?.trim() || null,
    biography: input.biography?.trim() || null,
    dateOfBirth: input.dateOfBirth ?? null,
    dateOfDeath: input.dateOfDeath ?? null,
    countryId: input.countryId,
    professions: input.professions,
    profileImageUrl: input.profileImageUrl?.trim() || null,
    socialLinks: input.socialLinks ?? {},
  });

  return created.populate("countryId", "code name");
}

export async function updatePerson(id: string, input: Partial<PersonInput>) {
  await connectToDatabase();
  const person = await PersonModel.findById(id);
  if (!person) {
    throw new PersonServiceError("Person not found", 404);
  }

  const targetCountryId = input.countryId ?? String(person.countryId);
  if (input.countryId) {
    const countryExists = await CountryModel.exists({ _id: input.countryId });
    if (!countryExists) {
      throw new PersonServiceError("Referenced country does not exist", 404);
    }
    person.countryId = input.countryId as unknown as typeof person.countryId;
  }

  if (input.name !== undefined) {
    const trimmedName = input.name.trim();
    const dup = await PersonModel.findOne({
      _id: { $ne: id },
      name: new RegExp(`^${escapeRegex(trimmedName)}$`, "i"),
      countryId: targetCountryId,
    }).lean();
    if (dup) {
      throw new PersonServiceError(
        `A person named "${trimmedName}" from this country already exists`,
        409
      );
    }
    person.name = trimmedName;
  }

  if (input.originalName !== undefined) {
    person.originalName = input.originalName?.trim() || null;
  }
  if (input.biography !== undefined) {
    person.biography = input.biography?.trim() || null;
  }
  if (input.dateOfBirth !== undefined) {
    person.dateOfBirth = input.dateOfBirth ?? null;
  }
  if (input.dateOfDeath !== undefined) {
    person.dateOfDeath = input.dateOfDeath ?? null;
  }
  if (input.professions !== undefined) {
    person.professions = input.professions;
  }
  if (input.profileImageUrl !== undefined) {
    person.profileImageUrl = input.profileImageUrl?.trim() || null;
  }
  if (input.socialLinks !== undefined) {
    person.socialLinks = input.socialLinks;
  }

  await person.save();
  return person.populate("countryId", "code name");
}

export async function deletePerson(id: string) {
  await connectToDatabase();
  const person = await PersonModel.findById(id).lean();
  if (!person) {
    throw new PersonServiceError("Person not found", 404);
  }

  const creditRefs = await MovieCreditModel.countDocuments({ personId: id });
  if (creditRefs > 0) {
    throw new PersonServiceError(
      `Cannot delete "${person.name}": linked to ${creditRefs} movie credit(s). Remove credits first.`,
      400
    );
  }

  await PersonModel.deleteOne({ _id: id });
  return { deletedId: id };
}
