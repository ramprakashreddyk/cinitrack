import { NextRequest } from "next/server";
import { objectIdSchema } from "@/lib/validations";
import { apiError, apiSuccess } from "@/lib/api-response";
import {
  getPersonFilmography,
  PersonDetailsServiceError,
} from "@/services/person-details.service";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const idCheck = objectIdSchema.safeParse(id);
    if (!idCheck.success) {
      return apiError("Invalid person ID format", 400);
    }

    const result = await getPersonFilmography(idCheck.data);
    return apiSuccess(result);
  } catch (error) {
    if (error instanceof PersonDetailsServiceError) {
      return apiError(error.message, error.statusCode);
    }
    console.error("[Person Filmography API Error]", error);
    return apiError("Failed to fetch person filmography", 500);
  }
}
