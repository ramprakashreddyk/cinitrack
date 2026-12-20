import { NextRequest } from "next/server";
import { personSchema, objectIdSchema } from "@/lib/validations";
import { requireAdmin, AuthGuardError, handleGuardError } from "@/lib/auth/guards";
import {
  getPersonById,
  updatePerson,
  deletePerson,
  PersonServiceError,
} from "@/services/person.service";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const idCheck = objectIdSchema.safeParse(id);
    if (!idCheck.success) {
      return apiError("Invalid person ID format", 400);
    }

    const person = await getPersonById(id);
    return apiSuccess(person);
  } catch (error) {
    if (error instanceof PersonServiceError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to fetch person", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const idCheck = objectIdSchema.safeParse(id);
    if (!idCheck.success) {
      return apiError("Invalid person ID format", 400);
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON request body", 400);
    }

    const parsed = personSchema.partial().safeParse(body);
    if (!parsed.success) {
      return apiValidationError(parsed.error);
    }

    const updated = await updatePerson(id, parsed.data);
    return apiSuccess(updated, "Person updated successfully");
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof PersonServiceError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to update person", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const idCheck = objectIdSchema.safeParse(id);
    if (!idCheck.success) {
      return apiError("Invalid person ID format", 400);
    }

    const result = await deletePerson(id);
    return apiSuccess(result, "Person deleted successfully");
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof PersonServiceError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to delete person", 500);
  }
}
