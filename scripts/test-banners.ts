import assert from "node:assert/strict";
import mongoose from "mongoose";

import {
  createBanner,
  deleteBanner,
  getBannerById,
  listActiveBanners,
  listBannersAdmin,
  reorderBanners,
  updateBanner,
  BannerServiceError,
} from "../src/services/banner.service";

async function run() {
  const createdIds: string[] = [];
  try {
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const inTwoDays = new Date(now.getTime() + 48 * 60 * 60 * 1000);

    // 1. Reject invalid date window
    await assert.rejects(
      () =>
        createBanner({
          title: "__test__ invalid dates",
          desktopImageUrl: "https://example.com/desktop.jpg",
          displayOrder: 1,
          isActive: true,
          startDate: tomorrow,
          endDate: yesterday,
        }),
      (err: unknown) =>
        err instanceof BannerServiceError && err.statusCode === 400
    );

    // 2. Create active open-ended banner
    const activeOpen = await createBanner({
      title: "__test__ active open",
      subtitle: "In theaters",
      desktopImageUrl: "https://example.com/open-d.jpg",
      mobileImageUrl: "https://example.com/open-m.jpg",
      ctaLabel: "Explore",
      ctaLink: "https://example.com/movie",
      displayOrder: 2,
      isActive: true,
    });
    assert.ok(activeOpen);
    createdIds.push(String(activeOpen._id));

    // 3. Create active windowed banner (yesterday -> tomorrow)
    const activeWindow = await createBanner({
      title: "__test__ active window",
      desktopImageUrl: "https://example.com/win-d.jpg",
      displayOrder: 1,
      isActive: true,
      startDate: yesterday,
      endDate: tomorrow,
    });
    assert.ok(activeWindow);
    createdIds.push(String(activeWindow._id));

    // 4. Create expired banner
    const expired = await createBanner({
      title: "__test__ expired",
      desktopImageUrl: "https://example.com/exp-d.jpg",
      displayOrder: 0,
      isActive: true,
      startDate: twoDaysAgo,
      endDate: yesterday,
    });
    assert.ok(expired);
    createdIds.push(String(expired._id));

    // 5. Create future banner
    const future = await createBanner({
      title: "__test__ future",
      desktopImageUrl: "https://example.com/fut-d.jpg",
      displayOrder: 0,
      isActive: true,
      startDate: tomorrow,
      endDate: inTwoDays,
    });
    assert.ok(future);
    createdIds.push(String(future._id));

    // 6. Create inactive banner
    const inactive = await createBanner({
      title: "__test__ inactive",
      desktopImageUrl: "https://example.com/inact-d.jpg",
      displayOrder: 0,
      isActive: false,
    });
    assert.ok(inactive);
    createdIds.push(String(inactive._id));

    // Verify active endpoint excludes expired, future, and inactive
    const activeList = await listActiveBanners(now);
    const activeIds = new Set(activeList.map((b) => String(b._id)));
    assert.equal(activeIds.has(String(activeOpen._id)), true);
    assert.equal(activeIds.has(String(activeWindow._id)), true);
    assert.equal(activeIds.has(String(expired._id)), false);
    assert.equal(activeIds.has(String(future._id)), false);
    assert.equal(activeIds.has(String(inactive._id)), false);

    // Verify admin list sees all 5
    const adminList = await listBannersAdmin();
    const adminIds = new Set(adminList.map((b) => String(b._id)));
    for (const id of createdIds) {
      assert.equal(adminIds.has(id), true);
    }

    // Verify reorder updates displayOrder
    await reorderBanners([String(activeOpen._id), String(activeWindow._id)]);
    const first = await getBannerById(String(activeOpen._id));
    const second = await getBannerById(String(activeWindow._id));
    assert.equal(first.displayOrder, 0);
    assert.equal(second.displayOrder, 1);

    // Verify update
    const updated = await updateBanner(String(activeOpen._id), {
      title: "__test__ active open updated",
      isActive: false,
    });
    assert.equal(updated.title, "__test__ active open updated");
    assert.equal(updated.isActive, false);

    const activeAfterDisable = await listActiveBanners(now);
    assert.equal(
      activeAfterDisable.some((b) => String(b._id) === String(activeOpen._id)),
      false
    );

    console.log("ALL BANNER SERVICE TESTS PASSED");
  } finally {
    for (const id of createdIds) {
      await deleteBanner(id).catch(() => {});
    }
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
