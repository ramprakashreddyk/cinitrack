import assert from "node:assert/strict";
import mongoose from "mongoose";
import { getAdminDashboardMetrics } from "../src/services/analytics.service";

async function run() {
  try {
    const metrics = await getAdminDashboardMetrics();
    assert.equal(
      metrics.movies.total,
      metrics.movies.published + metrics.movies.draft + metrics.movies.archived
    );
    assert.ok(metrics.users.totalAll >= metrics.users.totalRegistered);
    assert.ok(Array.isArray(metrics.recentMovies));
    assert.ok(Array.isArray(metrics.recentReviews));
    assert.ok(Array.isArray(metrics.recentAuditLogs));
    console.log("ANALYTICS METRICS VERIFIED:", {
      movies: metrics.movies,
      users: metrics.users,
      directory: metrics.directory,
    });
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
