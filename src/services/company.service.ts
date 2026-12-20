import { connectToDatabase } from "@/lib/db/mongodb";
import {
  CompanyModel,
  CountryModel,
  MovieModel,
  MovieReleaseModel,
} from "@/lib/db/models";
import type { CompanyInput } from "@/lib/validations";
import type { CompanyType, PaginationMeta } from "@/types";

export class CompanyServiceError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function listCompanies(options?: {
  page?: number;
  limit?: number;
  all?: boolean;
  search?: string;
  type?: CompanyType;
  countryId?: string;
  activeOnly?: boolean;
}) {
  await connectToDatabase();

  const page = Math.max(1, options?.page ?? 1);
  const limit = options?.all
    ? 0
    : Math.min(100, Math.max(1, options?.limit ?? 20));
  const skip = options?.all ? 0 : (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (options?.type) filter.type = options.type;
  if (options?.countryId) filter.countryId = options.countryId;
  if (options?.activeOnly) filter.isActive = true;
  if (options?.search?.trim()) {
    filter.name = new RegExp(escapeRegex(options.search.trim()), "i");
  }

  let query = CompanyModel.find(filter)
    .populate("countryId", "code name")
    .sort({ name: 1 });

  if (!options?.all) {
    query = query.skip(skip).limit(limit);
  }

  const [companies, total, prodAgg, distAgg] = await Promise.all([
    query.lean(),
    CompanyModel.countDocuments(filter),
    MovieModel.aggregate<{ _id: unknown; count: number }>([
      { $unwind: "$productionCompanyIds" },
      { $group: { _id: "$productionCompanyIds", count: { $sum: 1 } } },
    ]),
    MovieReleaseModel.aggregate<{ _id: unknown; count: number }>([
      { $match: { distributorId: { $ne: null } } },
      { $group: { _id: "$distributorId", count: { $sum: 1 } } },
    ]),
  ]);

  const refCountMap = new Map<string, number>();
  for (const agg of [prodAgg, distAgg]) {
    for (const row of agg) {
      if (!row._id) continue;
      const key = String(row._id);
      refCountMap.set(key, (refCountMap.get(key) ?? 0) + row.count);
    }
  }

  const items = companies.map((c) => ({
    ...c,
    referenceCount: refCountMap.get(String(c._id)) ?? 0,
  }));

  const totalPages = Math.max(1, Math.ceil(total / (limit || 1)));
  const pagination: PaginationMeta = {
    page,
    limit: options?.all ? total : limit,
    total,
    totalPages: options?.all ? 1 : totalPages,
    hasNextPage: !options?.all && page < totalPages,
    hasPrevPage: !options?.all && page > 1,
  };

  return { items, pagination };
}

export async function getCompanyTypeCounts(): Promise<
  Record<"ALL" | CompanyType, number>
> {
  await connectToDatabase();
  const [all, production, distribution, both] = await Promise.all([
    CompanyModel.countDocuments({}),
    CompanyModel.countDocuments({ type: "PRODUCTION" }),
    CompanyModel.countDocuments({ type: "DISTRIBUTION" }),
    CompanyModel.countDocuments({ type: "BOTH" }),
  ]);
  return { ALL: all, PRODUCTION: production, DISTRIBUTION: distribution, BOTH: both };
}

export async function searchCompanies(
  query: string,
  type?: CompanyType,
  limit: number = 15,
  page: number = 1
) {
  await connectToDatabase();
  const filter: Record<string, unknown> = { isActive: true };
  if (type) {
    filter.$or = [{ type }, { type: "BOTH" }];
  }
  if (query.trim()) {
    filter.name = new RegExp(escapeRegex(query.trim()), "i");
  }

  const skip = Math.max(0, page - 1) * limit;
  const [items, total] = await Promise.all([
    CompanyModel.find(filter)
      .select("name type logoUrl countryId")
      .populate("countryId", "code name")
      .sort({ name: 1, _id: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    CompanyModel.countDocuments(filter),
  ]);

  return { items, hasMore: skip + items.length < total };
}

export async function getCompanyById(id: string) {
  await connectToDatabase();
  const company = await CompanyModel.findById(id)
    .populate("countryId", "code name")
    .lean();

  if (!company) {
    throw new CompanyServiceError("Company not found", 404);
  }

  const [prodRefs, distRefs] = await Promise.all([
    MovieModel.countDocuments({ productionCompanyIds: id }),
    MovieReleaseModel.countDocuments({ distributorId: id }),
  ]);

  return { ...company, referenceCount: prodRefs + distRefs };
}

export async function createCompany(input: CompanyInput) {
  await connectToDatabase();

  const countryExists = await CountryModel.exists({ _id: input.countryId });
  if (!countryExists) {
    throw new CompanyServiceError("Referenced country does not exist", 404);
  }

  const trimmedName = input.name.trim();
  const existing = await CompanyModel.findOne({
    name: new RegExp(`^${escapeRegex(trimmedName)}$`, "i"),
  }).lean();
  if (existing) {
    throw new CompanyServiceError(
      `Company "${trimmedName}" already exists`,
      409
    );
  }

  const created = await CompanyModel.create({
    name: trimmedName,
    type: input.type,
    countryId: input.countryId,
    foundedYear: input.foundedYear ?? null,
    description: input.description?.trim() || null,
    websiteUrl: input.websiteUrl?.trim() || null,
    logoUrl: input.logoUrl?.trim() || null,
    isActive: input.isActive,
  });

  return created.populate("countryId", "code name");
}

export async function updateCompany(id: string, input: Partial<CompanyInput>) {
  await connectToDatabase();
  const company = await CompanyModel.findById(id);
  if (!company) {
    throw new CompanyServiceError("Company not found", 404);
  }

  if (input.countryId) {
    const countryExists = await CountryModel.exists({ _id: input.countryId });
    if (!countryExists) {
      throw new CompanyServiceError("Referenced country does not exist", 404);
    }
    company.countryId = input.countryId as unknown as typeof company.countryId;
  }

  if (input.name !== undefined) {
    const trimmedName = input.name.trim();
    const dup = await CompanyModel.findOne({
      _id: { $ne: id },
      name: new RegExp(`^${escapeRegex(trimmedName)}$`, "i"),
    }).lean();
    if (dup) {
      throw new CompanyServiceError(
        `Company "${trimmedName}" already exists`,
        409
      );
    }
    company.name = trimmedName;
  }

  if (input.type !== undefined) company.type = input.type;
  if (input.foundedYear !== undefined)
    company.foundedYear = input.foundedYear ?? null;
  if (input.description !== undefined)
    company.description = input.description?.trim() || null;
  if (input.websiteUrl !== undefined)
    company.websiteUrl = input.websiteUrl?.trim() || null;
  if (input.logoUrl !== undefined)
    company.logoUrl = input.logoUrl?.trim() || null;
  if (input.isActive !== undefined) company.isActive = input.isActive;

  await company.save();
  return company.populate("countryId", "code name");
}

export async function deleteCompany(id: string) {
  await connectToDatabase();
  const company = await CompanyModel.findById(id).lean();
  if (!company) {
    throw new CompanyServiceError("Company not found", 404);
  }

  const [prodRefs, distRefs] = await Promise.all([
    MovieModel.countDocuments({ productionCompanyIds: id }),
    MovieReleaseModel.countDocuments({ distributorId: id }),
  ]);

  const totalRefs = prodRefs + distRefs;
  if (totalRefs > 0) {
    throw new CompanyServiceError(
      `Cannot delete "${company.name}": referenced by ${totalRefs} movie/release record(s). Deactivate it instead.`,
      400
    );
  }

  await CompanyModel.deleteOne({ _id: id });
  return { deletedId: id };
}
