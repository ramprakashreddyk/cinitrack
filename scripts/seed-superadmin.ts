import { connectToDatabase, disconnectDatabase } from "../src/lib/db/mongodb";
import { UserModel } from "../src/lib/db/models";
import { hashPassword } from "../src/lib/auth/password";

function getArgValue(flag: string): string | undefined {
  const prefix = `--${flag}=`;
  const match = process.argv.find((arg) => arg.startsWith(prefix));
  return match ? match.slice(prefix.length).trim() : undefined;
}

/**
 * Idempotent Super Admin CLI Bootstrap Script
 *
 * Usage:
 *   npm run seed:superadmin
 *   npx tsx --env-file=.env.local scripts/seed-superadmin.ts --email=admin@cinetrack.com --password=YourSecurePassword
 */
async function seedSuperAdmin() {
  const email = (
    getArgValue("email") ||
    process.env.SUPER_ADMIN_EMAIL ||
    "admin@cinetrack.com"
  )
    .trim()
    .toLowerCase();

  const explicitPassword =
    getArgValue("password") || process.env.SUPER_ADMIN_PASSWORD;
  const password = explicitPassword || "CineTrackAdmin@2026";
  const name = getArgValue("name") || "Super Admin";

  console.log(`Connecting to MongoDB Atlas (cinetrack)...`);
  await connectToDatabase();

  try {
    const existing = await UserModel.findOne({ email });

    if (existing) {
      let updated = false;
      if (existing.role !== "SUPER_ADMIN") {
        existing.role = "SUPER_ADMIN";
        updated = true;
      }
      if (existing.status !== "ACTIVE") {
        existing.status = "ACTIVE";
        updated = true;
      }
      if (explicitPassword) {
        existing.passwordHash = await hashPassword(explicitPassword);
        existing.tokenVersion += 1;
        updated = true;
      }

      if (updated) {
        await existing.save();
        console.log(`✅ Updated existing Super Admin account: ${email}`);
      } else {
        console.log(`ℹ️ Super Admin account already exists and is active: ${email}`);
      }
    } else {
      const passwordHash = await hashPassword(password);
      await UserModel.create({
        name,
        email,
        passwordHash,
        role: "SUPER_ADMIN",
        status: "ACTIVE",
        tokenVersion: 0,
      });
      console.log(`✅ Created Super Admin account: ${email}`);
      if (!explicitPassword) {
        console.log(
          `⚠️ Default bootstrap password used. Please change it after your first login.`
        );
      }
    }

    const activeSuperAdmins = await UserModel.countDocuments({
      role: "SUPER_ADMIN",
      status: "ACTIVE",
    });
    console.log(`ℹ️ Total active SUPER_ADMIN accounts: ${activeSuperAdmins}`);
  } catch (error) {
    console.error("❌ Super Admin bootstrap failed:", error);
    process.exit(1);
  } finally {
    await disconnectDatabase();
  }
}

seedSuperAdmin();
