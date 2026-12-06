import {
  safeUrlSchema,
  ratingSchema,
  movieSchema,
  registerSchema,
} from "../src/lib/validations";

/**
 * Validation test runner to verify edge cases
 * Run with: npx tsx scripts/test-validations.ts
 */
function runValidationTests() {
  console.log("Running Zod schema validation tests...\n");

  // 1. Safe URL Tests (supporting query params and no file extension)
  const queryParamUrl =
    "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80";
  const urlRes = safeUrlSchema.safeParse(queryParamUrl);
  if (!urlRes.success) {
    console.error("❌ Failed: Valid query-param URL was rejected:", urlRes.error);
    process.exit(1);
  }
  console.log("✅ Query-parameterized URL successfully accepted.");

  const invalidSchemeUrl = "javascript:alert('xss')";
  const invalidUrlRes = safeUrlSchema.safeParse(invalidSchemeUrl);
  if (invalidUrlRes.success) {
    console.error("❌ Failed: javascript: scheme was improperly accepted!");
    process.exit(1);
  }
  console.log("✅ Insecure javascript: URL correctly rejected.");

  // 2. Rating Score Bounds (1–10 integer only)
  const validRating = ratingSchema.safeParse({
    movieId: "507f1f77bcf86cd799439011",
    score: 9,
  });
  if (!validRating.success) {
    console.error("❌ Failed: Valid rating rejected:", validRating.error);
    process.exit(1);
  }
  console.log("✅ Valid 9/10 rating accepted.");

  const outOfBoundsRating = ratingSchema.safeParse({
    movieId: "507f1f77bcf86cd799439011",
    score: 11,
  });
  if (outOfBoundsRating.success) {
    console.error("❌ Failed: Rating score of 11 was improperly accepted!");
    process.exit(1);
  }
  console.log("✅ Out-of-bounds rating (>10) correctly rejected.");

  const zeroRating = ratingSchema.safeParse({
    movieId: "507f1f77bcf86cd799439011",
    score: 0,
  });
  if (zeroRating.success) {
    console.error("❌ Failed: Rating score of 0 was improperly accepted!");
    process.exit(1);
  }
  console.log("✅ Out-of-bounds rating (<1) correctly rejected.");

  // 3. Password Confirmation mismatch check
  const badRegister = registerSchema.safeParse({
    name: "Alex",
    email: "alex@example.com",
    password: "Password123",
    confirmPassword: "MismatchPassword123",
  });
  if (badRegister.success) {
    console.error("❌ Failed: Password mismatch was improperly accepted!");
    process.exit(1);
  }
  console.log("✅ Registration password mismatch correctly rejected.");

  console.log("\n🎉 All Zod validation tests passed successfully!");
}

runValidationTests();
