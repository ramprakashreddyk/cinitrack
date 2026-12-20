import { NextRequest } from "next/server";
import { z } from "zod";
import { apiError, apiSuccess } from "@/lib/api-response";
import { handleGuardError, requireAdmin } from "@/lib/auth/guards";
import {
  boxOfficeVerdictEnum,
  movieDepartmentEnum,
} from "@/lib/validations/movie.schema";
import {
  addPersonFilmographyEntry,
  getAdminPersonFilmography,
  PersonDetailsServiceError,
} from "@/services/person-details.service";

const addFilmographySchema = z.object({
  mode: z.enum(["LINK_EXISTING", "QUICK_CREATE"]),
  movieId: z.string().optional(),
  department: movieDepartmentEnum,
  role: z.string().trim().min(1, "Role is required"),
  characterName: z.string().trim().nullable().optional(),
  isLead: z.boolean().optional(),
  title: z.string().trim().optional(),
  primaryReleaseDate: z.string().nullable().optional(),
  originCountryId: z.string().optional(),
  filmIndustryId: z.string().nullable().optional(),
  originalLanguage: z.string().optional(),
  genreIds: z.array(z.string()).optional(),
  runtime: z.coerce.number().min(1).optional(),
  synopsis: z.string().optional(),
  currency: z.string().optional(),
  budget: z.coerce.number().min(0).nullable().optional(),
  grossCollection: z.coerce.number().min(0).nullable().optional(),
  boxOfficeVerdict: boxOfficeVerdictEnum.nullable().optional(),
});

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const data = await getAdminPersonFilmography(id);
    return apiSuccess(data);
  } catch (err) {
    if (err instanceof PersonDetailsServiceError) {
      return apiError(err.message, err.statusCode);
    }
    return handleGuardError(err);
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await req.json();
    const parsed = addFilmographySchema.safeParse(body);
    if (!parsed.success) {
      return apiError(
        parsed.error.issues[0]?.message ?? "Invalid filmography payload",
        400
      );
    }

    const credit = await addPersonFilmographyEntry(id, parsed.data);
    return apiSuccess(credit, "Filmography entry added", 201);
  } catch (err) {
    if (err instanceof PersonDetailsServiceError) {
      return apiError(err.message, err.statusCode);
    }
    const msg =
      err instanceof Error ? err.message : "Failed to add filmography entry";
    if (msg.toLowerCase().includes("duplicate") || msg.toLowerCase().includes("already")) {
      return apiError(msg, 409);
    }
    return handleGuardError(err);
  }
}
