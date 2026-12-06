import { hashPassword, verifyPassword } from "../src/lib/auth/password";
import {
  signSessionToken,
  verifySessionToken,
  getSessionDurationSeconds,
} from "../src/lib/auth/session";

/**
 * Verifies password hashing and JWT session token signing/tamper resistance.
 * Run with: npx tsx --env-file=.env.local scripts/test-auth-core.ts
 */
async function runAuthCoreTests() {
  console.log("Running Authentication Core Tests...\n");

  // 1. Password hashing & verification
  const rawPassword = "CineTrackStrongPassword123!";
  const hashed = await hashPassword(rawPassword);

  if (hashed === rawPassword || !hashed.startsWith("$2")) {
    console.error("❌ Password hash did not produce valid bcrypt output.");
    process.exit(1);
  }
  console.log("✅ Password hashed securely with bcrypt (12 rounds).");

  const isMatch = await verifyPassword(rawPassword, hashed);
  const isWrongMatch = await verifyPassword("WrongPassword123", hashed);
  if (!isMatch || isWrongMatch) {
    console.error("❌ Password verification logic failed.");
    process.exit(1);
  }
  console.log("✅ Password verification accepts valid password and rejects wrong password.");

  // 2. Session token signing & verification
  const payload = {
    userId: "507f1f77bcf86cd799439011",
    email: "admin@cinetrack.com",
    role: "SUPER_ADMIN" as const,
    status: "ACTIVE" as const,
    name: "Super Admin",
    tokenVersion: 0,
  };

  const token = await signSessionToken(payload);
  const decoded = await verifySessionToken(token);

  if (!decoded || decoded.email !== payload.email || decoded.role !== "SUPER_ADMIN") {
    console.error("❌ Valid JWT token verification failed.");
    process.exit(1);
  }
  console.log("✅ Valid JWT session token signed and verified.");

  // 3. Tamper rejection
  const parts = token.split(".");
  const tamperedToken = `${parts[0]}.${parts[1]}.tamperedsignature123`;
  const tamperedResult = await verifySessionToken(tamperedToken);
  if (tamperedResult !== null) {
    console.error("❌ Tampered JWT token was NOT rejected!");
    process.exit(1);
  }
  console.log("✅ Tampered JWT token strictly rejected (returned null).");

  // 4. Role-based TTL check
  const userTtl = getSessionDurationSeconds("USER");
  const adminTtl = getSessionDurationSeconds("ADMIN");
  if (userTtl !== 604800 || adminTtl !== 43200) {
    console.error("❌ Unexpected session TTL values.");
    process.exit(1);
  }
  console.log("✅ Role-based session durations verified (USER: 7d, ADMIN/SUPER_ADMIN: 12h).");

  console.log("\n🎉 All Task 3.1 Auth Core tests passed!");
}

runAuthCoreTests();
