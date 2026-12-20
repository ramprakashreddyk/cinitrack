import { NextRequest } from "next/server";
import { companySchema, objectIdSchema } from "@/lib/validations";
import { requireAdmin, AuthGuardError, handleGuardError } from "@/lib/auth/guards";
import {
  getCompanyById,
  updateCompany,
  deleteCompany,
  CompanyServiceError,
} from "@/services/company.service";
import { apiSuccess, apiError, apiValidationError } from "@/lib/api-response";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const idCheck = objectIdSchema.safeParse(id);
    if (!idCheck.success) {
      return apiError("Invalid company ID format", 400);
    }

    const company = await getCompanyById(id);
    return apiSuccess(company);
  } catch (error) {
    if (error instanceof CompanyServiceError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to fetch company", 500);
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
      return apiError("Invalid company ID format", 400);
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError("Invalid JSON request body", 400);
    }

    const parsed = companySchema.partial().safeParse(body);
    if (!parsed.success) {
      return apiValidationError(parsed.error);
    }

    const updated = await updateCompany(id, parsed.data);
    return apiSuccess(updated, "Company updated successfully");
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof CompanyServiceError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to update company", 500);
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
      return apiError("Invalid company ID format", 400);
    }

    const result = await deleteCompany(id);
    return apiSuccess(result, "Company deleted successfully");
  } catch (error) {
    if (error instanceof AuthGuardError) return handleGuardError(error);
    if (error instanceof CompanyServiceError) {
      return apiError(error.message, error.statusCode);
    }
    return apiError("Failed to delete company", 500);
  }
}
