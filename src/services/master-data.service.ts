import { connectToDatabase } from "@/lib/db/mongodb";
import {
  CountryModel,
  FilmIndustryModel,
  MasterDataModel,
  PersonModel,
  CompanyModel,
  MovieModel,
  MovieReleaseModel,
} from "@/lib/db/models";
import type {
  CountryInput,
  FilmIndustryInput,
  MasterDataInput,
} from "@/lib/validations";
import type { MasterDataType, ProductionType } from "@/types";

export class MasterDataError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

/* ============================================================================
 * COUNTRIES
 * ========================================================================== */

export async function listCountries(options?: {
  activeOnly?: boolean;
  search?: string;
}) {
  await connectToDatabase();
  const filter: Record<string, unknown> = {};
  if (options?.activeOnly) filter.isActive = true;
  if (options?.search) {
    const regex = new RegExp(options.search.trim(), "i");
    filter.$or = [{ name: regex }, { code: regex }, { continent: regex }];
  }
  const countries = await CountryModel.find(filter).sort({ name: 1 }).lean();

  const [indAgg, personAgg, companyAgg, movieAgg, relAgg, mdAgg] =
    await Promise.all([
      FilmIndustryModel.aggregate<{ _id: unknown; count: number }>([
        { $group: { _id: "$countryId", count: { $sum: 1 } } },
      ]),
      PersonModel.aggregate<{ _id: unknown; count: number }>([
        { $group: { _id: "$countryId", count: { $sum: 1 } } },
      ]),
      CompanyModel.aggregate<{ _id: unknown; count: number }>([
        { $group: { _id: "$countryId", count: { $sum: 1 } } },
      ]),
      MovieModel.aggregate<{ _id: unknown; count: number }>([
        { $group: { _id: "$originCountryId", count: { $sum: 1 } } },
      ]),
      MovieReleaseModel.aggregate<{ _id: unknown; count: number }>([
        { $group: { _id: "$countryId", count: { $sum: 1 } } },
      ]),
      MasterDataModel.aggregate<{ _id: unknown; count: number }>([
        { $match: { countryId: { $ne: null } } },
        { $group: { _id: "$countryId", count: { $sum: 1 } } },
      ]),
    ]);

  const countMap = new Map<string, number>();
  for (const agg of [indAgg, personAgg, companyAgg, movieAgg, relAgg, mdAgg]) {
    for (const row of agg) {
      if (!row._id) continue;
      const key = String(row._id);
      countMap.set(key, (countMap.get(key) ?? 0) + row.count);
    }
  }

  return countries.map((c) => ({
    ...c,
    referenceCount: countMap.get(String(c._id)) ?? 0,
  }));
}

export async function createCountry(input: CountryInput) {
  await connectToDatabase();
  const code = input.code.trim().toUpperCase();
  const existing = await CountryModel.findOne({ code }).lean();
  if (existing) {
    throw new MasterDataError(
      `Country with code "${code}" already exists`,
      409
    );
  }
  const created = await CountryModel.create({
    code,
    name: input.name.trim(),
    continent: input.continent.trim(),
    isActive: input.isActive,
  });
  return created.toObject();
}

export async function updateCountry(id: string, input: Partial<CountryInput>) {
  await connectToDatabase();
  const country = await CountryModel.findById(id);
  if (!country) {
    throw new MasterDataError("Country not found", 404);
  }

  if (input.code && input.code.trim().toUpperCase() !== country.code) {
    const code = input.code.trim().toUpperCase();
    const dup = await CountryModel.findOne({ code, _id: { $ne: id } }).lean();
    if (dup) {
      throw new MasterDataError(
        `Country with code "${code}" already exists`,
        409
      );
    }
    country.code = code;
  }

  if (input.name !== undefined) country.name = input.name.trim();
  if (input.continent !== undefined) country.continent = input.continent.trim();
  if (input.isActive !== undefined) country.isActive = input.isActive;

  await country.save();
  return country.toObject();
}

export async function deleteCountry(id: string) {
  await connectToDatabase();
  const country = await CountryModel.findById(id).lean();
  if (!country) {
    throw new MasterDataError("Country not found", 404);
  }

  const [
    industryCount,
    personCount,
    companyCount,
    movieCount,
    releaseCount,
    certCount,
  ] = await Promise.all([
    FilmIndustryModel.countDocuments({ countryId: id }),
    PersonModel.countDocuments({ countryId: id }),
    CompanyModel.countDocuments({ countryId: id }),
    MovieModel.countDocuments({ originCountryId: id }),
    MovieReleaseModel.countDocuments({ countryId: id }),
    MasterDataModel.countDocuments({ countryId: id }),
  ]);

  const totalRefs =
    industryCount +
    personCount +
    companyCount +
    movieCount +
    releaseCount +
    certCount;

  if (totalRefs > 0) {
    throw new MasterDataError(
      `Cannot delete country "${country.name}": it is referenced by ${totalRefs} record(s). Deactivate it instead.`,
      400
    );
  }

  await CountryModel.deleteOne({ _id: id });
  return { deletedId: id };
}

/* ============================================================================
 * FILM INDUSTRIES (Linked to Country via countryId)
 * ========================================================================== */

export async function listFilmIndustries(options?: {
  countryId?: string;
  activeOnly?: boolean;
  search?: string;
}) {
  await connectToDatabase();
  const filter: Record<string, unknown> = {};
  if (options?.countryId) filter.countryId = options.countryId;
  if (options?.activeOnly) filter.isActive = true;
  if (options?.search) {
    filter.name = new RegExp(options.search.trim(), "i");
  }
  const industries = await FilmIndustryModel.find(filter)
    .populate("countryId", "code name")
    .sort({ name: 1 })
    .lean();

  const movieAgg = await MovieModel.aggregate<{ _id: unknown; count: number }>([
    { $match: { filmIndustryId: { $ne: null } } },
    { $group: { _id: "$filmIndustryId", count: { $sum: 1 } } },
  ]);
  const countMap = new Map(
    movieAgg.filter((r) => r._id).map((r) => [String(r._id), r.count])
  );

  return industries.map((ind) => ({
    ...ind,
    referenceCount: countMap.get(String(ind._id)) ?? 0,
  }));
}

export async function createFilmIndustry(input: FilmIndustryInput) {
  await connectToDatabase();
  const countryExists = await CountryModel.exists({ _id: input.countryId });
  if (!countryExists) {
    throw new MasterDataError("Referenced country does not exist", 404);
  }

  const name = input.name.trim();
  const existing = await FilmIndustryModel.findOne({
    name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
  }).lean();
  if (existing) {
    throw new MasterDataError(
      `Film industry "${name}" already exists`,
      409
    );
  }

  const created = await FilmIndustryModel.create({
    name,
    countryId: input.countryId,
    description: input.description ?? null,
    isActive: input.isActive,
  });
  return created.toObject();
}

export async function updateFilmIndustry(
  id: string,
  input: Partial<FilmIndustryInput>
) {
  await connectToDatabase();
  const industry = await FilmIndustryModel.findById(id);
  if (!industry) {
    throw new MasterDataError("Film industry not found", 404);
  }

  if (input.countryId) {
    const countryExists = await CountryModel.exists({ _id: input.countryId });
    if (!countryExists) {
      throw new MasterDataError("Referenced country does not exist", 404);
    }
    industry.countryId = input.countryId as unknown as typeof industry.countryId;
  }

  if (input.name !== undefined) {
    const name = input.name.trim();
    const dup = await FilmIndustryModel.findOne({
      name: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
      _id: { $ne: id },
    }).lean();
    if (dup) {
      throw new MasterDataError(`Film industry "${name}" already exists`, 409);
    }
    industry.name = name;
  }

  if (input.description !== undefined) {
    industry.description = input.description ?? null;
  }
  if (input.isActive !== undefined) {
    industry.isActive = input.isActive;
  }

  await industry.save();
  return industry.toObject();
}

export async function deleteFilmIndustry(id: string) {
  await connectToDatabase();
  const industry = await FilmIndustryModel.findById(id).lean();
  if (!industry) {
    throw new MasterDataError("Film industry not found", 404);
  }

  const movieRefs = await MovieModel.countDocuments({ filmIndustryId: id });
  if (movieRefs > 0) {
    throw new MasterDataError(
      `Cannot delete film industry "${industry.name}": it is referenced by ${movieRefs} movie(s). Deactivate it instead.`,
      400
    );
  }

  await FilmIndustryModel.deleteOne({ _id: id });
  return { deletedId: id };
}

/* ============================================================================
 * MASTER DATA ITEMS (GENRE, LANGUAGE, CERTIFICATION, PRODUCTION_TYPE)
 * ========================================================================== */

export async function listMasterData(options?: {
  type?: MasterDataType;
  countryId?: string;
  activeOnly?: boolean;
  search?: string;
}) {
  await connectToDatabase();
  const filter: Record<string, unknown> = {};
  if (options?.type) filter.type = options.type;
  if (options?.countryId) filter.countryId = options.countryId;
  if (options?.activeOnly) filter.isActive = true;
  if (options?.search) {
    const regex = new RegExp(options.search.trim(), "i");
    filter.$or = [{ name: regex }, { code: regex }];
  }
  const items = await MasterDataModel.find(filter)
    .populate("countryId", "code name")
    .sort({ displayOrder: 1, name: 1 })
    .lean();

  const [genreAgg, origLangAgg, availLangAgg, certAgg, prodTypeAgg] =
    await Promise.all([
      MovieModel.aggregate<{ _id: unknown; count: number }>([
        { $unwind: "$genreIds" },
        { $group: { _id: "$genreIds", count: { $sum: 1 } } },
      ]),
      MovieModel.aggregate<{ _id: string; count: number }>([
        { $group: { _id: "$originalLanguage", count: { $sum: 1 } } },
      ]),
      MovieModel.aggregate<{ _id: string; count: number }>([
        { $unwind: "$availableLanguages" },
        { $group: { _id: "$availableLanguages", count: { $sum: 1 } } },
      ]),
      MovieReleaseModel.aggregate<{ _id: string; count: number }>([
        { $match: { certification: { $ne: null } } },
        { $group: { _id: "$certification", count: { $sum: 1 } } },
      ]),
      MovieModel.aggregate<{ _id: string; count: number }>([
        { $group: { _id: "$productionType", count: { $sum: 1 } } },
      ]),
    ]);

  const genreMap = new Map(genreAgg.map((r) => [String(r._id), r.count]));
  const langMap = new Map<string, number>();
  for (const r of [...origLangAgg, ...availLangAgg]) {
    if (r._id) langMap.set(r._id.toLowerCase(), (langMap.get(r._id.toLowerCase()) ?? 0) + r.count);
  }
  const certMap = new Map(certAgg.map((r) => [r._id, r.count]));
  const prodTypeMap = new Map(prodTypeAgg.map((r) => [r._id, r.count]));

  return items.map((item) => {
    let referenceCount = 0;
    if (item.type === "GENRE") referenceCount = genreMap.get(String(item._id)) ?? 0;
    else if (item.type === "LANGUAGE") referenceCount = langMap.get(item.code.toLowerCase()) ?? 0;
    else if (item.type === "CERTIFICATION") referenceCount = (certMap.get(item.code) ?? 0) + (certMap.get(item.name) ?? 0);
    else if (item.type === "PRODUCTION_TYPE") referenceCount = prodTypeMap.get(item.code.toUpperCase()) ?? 0;
    return { ...item, referenceCount };
  });
}

export async function createMasterData(input: MasterDataInput) {
  await connectToDatabase();
  if (input.countryId) {
    const countryExists = await CountryModel.exists({ _id: input.countryId });
    if (!countryExists) {
      throw new MasterDataError("Referenced country does not exist", 404);
    }
  }

  const code = input.code.trim().toLowerCase();
  const existing = await MasterDataModel.findOne({
    type: input.type,
    code,
  }).lean();
  if (existing) {
    throw new MasterDataError(
      `${input.type} with code "${code}" already exists`,
      409
    );
  }

  const created = await MasterDataModel.create({
    type: input.type,
    code,
    name: input.name.trim(),
    description: input.description ?? null,
    countryId: input.countryId ?? null,
    displayOrder: input.displayOrder,
    isActive: input.isActive,
  });
  return created.toObject();
}

export async function updateMasterData(
  id: string,
  input: Partial<MasterDataInput>
) {
  await connectToDatabase();
  const item = await MasterDataModel.findById(id);
  if (!item) {
    throw new MasterDataError("Master data item not found", 404);
  }

  const targetType = input.type ?? item.type;
  const targetCode = input.code ? input.code.trim().toLowerCase() : item.code;

  if (targetType !== item.type || targetCode !== item.code) {
    const dup = await MasterDataModel.findOne({
      type: targetType,
      code: targetCode,
      _id: { $ne: id },
    }).lean();
    if (dup) {
      throw new MasterDataError(
        `${targetType} with code "${targetCode}" already exists`,
        409
      );
    }
    item.type = targetType;
    item.code = targetCode;
  }

  if (input.countryId !== undefined) {
    if (input.countryId) {
      const countryExists = await CountryModel.exists({ _id: input.countryId });
      if (!countryExists) {
        throw new MasterDataError("Referenced country does not exist", 404);
      }
    }
    item.countryId = (input.countryId ?? null) as unknown as typeof item.countryId;
  }

  if (input.name !== undefined) item.name = input.name.trim();
  if (input.description !== undefined)
    item.description = input.description ?? null;
  if (input.displayOrder !== undefined) item.displayOrder = input.displayOrder;
  if (input.isActive !== undefined) item.isActive = input.isActive;

  await item.save();
  return item.toObject();
}

export async function deleteMasterData(id: string) {
  await connectToDatabase();
  const item = await MasterDataModel.findById(id).lean();
  if (!item) {
    throw new MasterDataError("Master data item not found", 404);
  }

  let refCount = 0;

  if (item.type === "GENRE") {
    refCount = await MovieModel.countDocuments({ genreIds: id });
  } else if (item.type === "LANGUAGE") {
    refCount = await MovieModel.countDocuments({
      $or: [
        { originalLanguage: item.code },
        { availableLanguages: item.code },
      ],
    });
  } else if (item.type === "CERTIFICATION") {
    refCount = await MovieReleaseModel.countDocuments({
      $or: [{ certification: item.code }, { certification: item.name }],
    });
  } else if (item.type === "PRODUCTION_TYPE") {
    refCount = await MovieModel.countDocuments({
      productionType: item.code.toUpperCase() as ProductionType,
    });
  }

  if (refCount > 0) {
    throw new MasterDataError(
      `Cannot delete ${item.type.toLowerCase()} "${item.name}": it is referenced by ${refCount} record(s). Deactivate it instead.`,
      400
    );
  }

  await MasterDataModel.deleteOne({ _id: id });
  return { deletedId: id };
}

export async function getAllMasterData(options?: {
  includeInactive?: boolean;
}) {
  const activeOnly = !options?.includeInactive;
  const [countries, filmIndustries, items] = await Promise.all([
    listCountries({ activeOnly }),
    listFilmIndustries({ activeOnly }),
    listMasterData({ activeOnly }),
  ]);

  return {
    countries,
    filmIndustries,
    genres: items.filter((i) => i.type === "GENRE"),
    languages: items.filter((i) => i.type === "LANGUAGE"),
    certifications: items.filter((i) => i.type === "CERTIFICATION"),
    productionTypes: items.filter((i) => i.type === "PRODUCTION_TYPE"),
  };
}
