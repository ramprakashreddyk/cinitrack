import assert from "node:assert/strict";
import mongoose from "mongoose";
import { connectToDatabase } from "../src/lib/db/mongodb";
import { AuditLogModel, UserModel } from "../src/lib/db/models";
import { AuthGuardError } from "../src/lib/auth/guards";
import {
  listUsersAdmin,
  updateUserRoleAdmin,
  updateUserStatusAdmin,
} from "../src/services/user-admin.service";
import { listAuditLogs } from "../src/services/audit.service";

async function run() {
  let tempUserId: string | null = null;
  const createdAuditIds: string[] = [];

  try {
    await connectToDatabase();

    // Find an active SUPER_ADMIN for actor & last-super-admin safeguard test
    const superAdmins = await UserModel.find({
      role: "SUPER_ADMIN",
      status: "ACTIVE",
    }).lean();
    assert.ok(superAdmins.length >= 1, "Expected at least 1 active SUPER_ADMIN");
    const actorId = String(superAdmins[0]._id);

    // 1. If there is only 1 active SUPER_ADMIN, verify demoting/suspending it is blocked (400)
    if (superAdmins.length === 1) {
      await assert.rejects(
        () => updateUserRoleAdmin(actorId, "ADMIN", actorId),
        (err: unknown) => err instanceof AuthGuardError && err.statusCode === 400
      );
      await assert.rejects(
        () => updateUserStatusAdmin(actorId, "SUSPENDED", actorId),
        (err: unknown) => err instanceof AuthGuardError && err.statusCode === 400
      );
    }

    // 2. Create temporary USER
    const temp = await UserModel.create({
      name: "__test__ Governance User",
      email: `__test_gov_${Date.now()}@cinetrack.local`,
      passwordHash: "not-used-in-test",
      role: "USER",
      status: "ACTIVE",
    });
    tempUserId = String(temp._id);

    const listRes = await listUsersAdmin({ search: "__test_gov_" });
    assert.ok(listRes.items.some((u) => String(u._id) === tempUserId));

    // 3. Promote USER -> ADMIN and verify tokenVersion increment + ROLE_CHANGE audit log
    const promoted = await updateUserRoleAdmin(tempUserId, "ADMIN", actorId);
    assert.equal(promoted.role, "ADMIN");
    assert.equal(promoted.tokenVersion, 1);

    // 4. Suspend user and verify tokenVersion increment + STATUS_CHANGE audit log
    const suspended = await updateUserStatusAdmin(
      tempUserId,
      "SUSPENDED",
      actorId
    );
    assert.equal(suspended.status, "SUSPENDED");
    assert.equal(suspended.tokenVersion, 2);

    const logs = await listAuditLogs({ entityType: "USER", limit: 10 });
    const matchingLogs = logs.items.filter(
      (l) => String(l.entityId) === tempUserId
    );
    assert.equal(matchingLogs.length, 2);
    for (const l of matchingLogs) {
      createdAuditIds.push(String(l._id));
    }

    console.log("ALL USER GOVERNANCE & AUDIT LOG TESTS PASSED");
  } finally {
    if (tempUserId) {
      await UserModel.findByIdAndDelete(tempUserId).catch(() => {});
    }
    if (createdAuditIds.length > 0) {
      await AuditLogModel.deleteMany({
        _id: { $in: createdAuditIds },
      }).catch(() => {});
    }
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
