import { connectToDatabase, disconnectDatabase } from "../src/lib/db/mongodb";
import { UserModel } from "../src/lib/db/models";
import {
  registerUser,
  loginUser,
  getAuthenticatedUser,
  changeUserPassword,
  AuthServiceError,
} from "../src/services/auth.service";

/**
 * Integration test for Auth Service:
 * - Public registration (forces USER role, rejects duplicate 409)
 * - Login & password verification (rejects wrong password 401, rejects SUSPENDED 403)
 * - Password change & session invalidation via tokenVersion
 * Run with: npx tsx --env-file=.env.local scripts/test-auth-routes.ts
 */
async function testAuthService() {
  const testEmail = `test_auth_${Date.now()}@cinetrack.local`;
  const initialPassword = "TestPassword123";
  const newPassword = "UpdatedPassword456";

  console.log("Connecting to MongoDB Atlas for Auth Service tests...");
  await connectToDatabase();

  try {
    // 1. Register user
    const regResult = await registerUser({
      name: "Test Auth User",
      email: testEmail,
      password: initialPassword,
    });
    if (regResult.user.role !== "USER" || regResult.user.status !== "ACTIVE") {
      throw new Error("Public registration did not enforce USER role & ACTIVE status");
    }
    console.log("✅ Registration succeeded with USER role & ACTIVE status.");

    // 2. Duplicate email check (409)
    let dupRejected = false;
    try {
      await registerUser({
        name: "Duplicate User",
        email: testEmail,
        password: initialPassword,
      });
    } catch (err) {
      if (err instanceof AuthServiceError && err.statusCode === 409) {
        dupRejected = true;
      }
    }
    if (!dupRejected) {
      throw new Error("Duplicate email was not rejected with 409 Conflict");
    }
    console.log("✅ Duplicate email registration rejected with 409 Conflict.");

    // 3. Invalid password check (401)
    let badPassRejected = false;
    try {
      await loginUser({ email: testEmail, password: "WrongPassword999" });
    } catch (err) {
      if (err instanceof AuthServiceError && err.statusCode === 401) {
        badPassRejected = true;
      }
    }
    if (!badPassRejected) {
      throw new Error("Invalid password was not rejected with 401");
    }
    console.log("✅ Invalid password rejected with 401.");

    // 4. Valid login & session validation
    const loginResult = await loginUser({
      email: testEmail,
      password: initialPassword,
    });
    const sessionUser = await getAuthenticatedUser(loginResult.token);
    if (!sessionUser || sessionUser.email !== testEmail) {
      throw new Error("Valid session token failed getAuthenticatedUser");
    }
    console.log("✅ Login and live session verification succeeded.");

    // 5. Password change & prior token invalidation
    const changed = await changeUserPassword({
      userId: loginResult.user._id,
      currentPassword: initialPassword,
      newPassword,
    });
    const oldSessionAfterChange = await getAuthenticatedUser(loginResult.token);
    const newSessionAfterChange = await getAuthenticatedUser(changed.token);
    if (oldSessionAfterChange !== null || newSessionAfterChange === null) {
      throw new Error("Session invalidation on password change failed");
    }
    console.log("✅ Password change invalidated prior session token cleanly.");

    // 6. Suspended account login rejection (403)
    await UserModel.updateOne(
      { _id: loginResult.user._id },
      { $set: { status: "SUSPENDED" } }
    );
    let suspendedRejected = false;
    try {
      await loginUser({ email: testEmail, password: newPassword });
    } catch (err) {
      if (err instanceof AuthServiceError && err.statusCode === 403) {
        suspendedRejected = true;
      }
    }
    if (!suspendedRejected) {
      throw new Error("Suspended account login was not rejected with 403");
    }
    console.log("✅ Suspended account login rejected with 403 Forbidden.");

    console.log("\n🎉 All Task 3.2 Auth Service integration tests passed!");
  } finally {
    await UserModel.deleteOne({ email: testEmail });
    await disconnectDatabase();
  }
}

testAuthService().catch((err) => {
  console.error("❌ Auth Service test failed:", err);
  process.exit(1);
});
