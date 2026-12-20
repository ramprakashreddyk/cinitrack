import { connectToDatabase, disconnectDatabase } from "../src/lib/db/mongodb";
import { CountryModel } from "../src/lib/db/models";
import {
  createCompany,
  listCompanies,
  searchCompanies,
  updateCompany,
  deleteCompany,
  CompanyServiceError,
} from "../src/services/company.service";

/**
 * Integration test for Company Service:
 * - Create company (PRODUCTION, DISTRIBUTION, BOTH)
 * - Duplicate name rejection (409 Conflict)
 * - Type filter & search autocomplete
 * - Clean update & delete
 * Run with: npx tsx --env-file=.env.local scripts/test-companies.ts
 */
async function testCompanyService() {
  console.log("Connecting to MongoDB Atlas for Company tests...");
  await connectToDatabase();

  let companyId: string | null = null;

  try {
    const country = await CountryModel.findOne({ code: "US" }).lean();
    if (!country) {
      throw new Error("Expected seeded country 'US' to exist");
    }

    const uniqueName = `CineTrack Test Studios ${Date.now()}`;
    const created = await createCompany({
      name: uniqueName,
      type: "BOTH",
      countryId: country._id.toString(),
      foundedYear: 1995,
      logoUrl:
        "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=200&q=80",
      description: "Test production and distribution company.",
      isActive: true,
    });
    companyId = created._id.toString();
    console.log("✅ Created unified company (type: BOTH).");

    // Duplicate check (409)
    let dupBlocked = false;
    try {
      await createCompany({
        name: uniqueName,
        type: "PRODUCTION",
        countryId: country._id.toString(),
        isActive: true,
      });
    } catch (err) {
      if (err instanceof CompanyServiceError && err.statusCode === 409) {
        dupBlocked = true;
      }
    }
    if (!dupBlocked) {
      throw new Error("Duplicate company name was not rejected with 409");
    }
    console.log("✅ Duplicate company name rejected with 409 Conflict.");

    // Search autocomplete matching PRODUCTION (BOTH should match!)
    const searchRes = await searchCompanies(uniqueName.slice(0, 15), "PRODUCTION");
    if (!searchRes.items.some((c) => c._id.toString() === companyId)) {
      throw new Error("Search autocomplete did not match BOTH company for PRODUCTION filter");
    }
    console.log("✅ Autocomplete search matched BOTH company for PRODUCTION filter.");

    // Unpaginated list
    const listRes = await listCompanies({ all: true, type: "BOTH" });
    if (listRes.items.length === 0) {
      throw new Error("Unpaginated list returned 0 companies");
    }
    console.log("✅ Unpaginated list with type filter succeeded.");

    // Update
    const updated = await updateCompany(companyId, {
      description: "Updated studio bio.",
    });
    if (updated.description !== "Updated studio bio.") {
      throw new Error("Company update did not persist");
    }
    console.log("✅ Company update succeeded.");

    // Delete
    await deleteCompany(companyId);
    companyId = null;
    console.log("✅ Clean company deletion succeeded.");

    console.log("\n🎉 All Task 6.1 Company Service tests passed!");
  } finally {
    if (companyId) await deleteCompany(companyId).catch(() => {});
    await disconnectDatabase();
  }
}

testCompanyService().catch((err) => {
  console.error("❌ Company test failed:", err);
  process.exit(1);
});
