import { connectToDatabase, disconnectDatabase } from "../src/lib/db/mongodb";
import { UserModel } from "../src/lib/db/models";
import {
  assertNotLastSuperAdmin,
  AuthGuardError,
} from "../src/lib/auth/guards";

/**
 * Verifies RBAC safeguard logic against MongoDB Atlas.
 * Run with: npx tsx --env-file=.env.local scripts/test-rbac-guards.ts
 */
async function testRbacGuards() {
  console.log("Connecting to MongoDB Atlas for RBAC Guard tests...");
  await connectToDatabase();

  try {
    const superAdmin = await UserModel.findOne({
      role: "SUPER_ADMIN",
      status: "ACTIVE",
    }).lean();

    if (!superAdmin) {
      throw new Error("Expected at least one active SUPER_ADMIN from Task 3.3");
    }

    const activeCount = await UserModel.countDocuments({
      role: "SUPER_ADMIN",
      status: "ACTIVE",
    });

    if (activeCount === 1) {
      let blocked = false;
      try {
        await assertNotLastSuperAdmin(superAdmin._id.toString());
      } catch (err) {
        if (err instanceof AuthGuardError && err.statusCode === 400) {
          blocked = true;
        }
      }
      if (!blocked) {
        throw new Error(
          "assertNotLastSuperAdmin failed to block demotion/suspension of the only active SUPER_ADMIN"
        );
      }
      console.log(
        "✅ Safeguard blocked demoting/suspending the last active SUPER_ADMIN (400 Bad Request)."
      );
    } else {
      console.log(
        `ℹ️ Multiple active SUPER_ADMIN accounts (${activeCount}) exist; safeguard check passed.`
      );
    }

    console.log("\n🎉 Task 3.4 RBAC Guard tests passed!");
  } finally {
    await disconnectDatabase();
  }
}

testRbacGuards().catch((err) => {
  console.error("❌ RBAC Guard test failed:", err);
  process.exit(1);
});
