import { connectToDatabase } from "@/lib/db/mongodb";
import {
  AuditLogModel,
  BannerModel,
  CompanyModel,
  MovieModel,
  PersonModel,
  ReviewModel,
  UserModel,
} from "@/lib/db/models";

export interface AdminMetricsPayload {
  movies: {
    total: number;
    published: number;
    draft: number;
    archived: number;
    byReleaseStatus: {
      nowShowing: number;
      upcoming: number;
      released: number;
      planned: number;
      postponed: number;
      cancelled: number;
    };
  };
  users: {
    totalRegistered: number;
    activeRegistered: number;
    totalAll: number;
    activeAll: number;
  };
  directory: {
    totalPeople: number;
    totalCompanies: number;
    activeBanners: number;
  };
  recentMovies: unknown[];
  recentReviews: unknown[];
  recentAuditLogs: unknown[];
}

export async function getAdminDashboardMetrics(): Promise<AdminMetricsPayload> {
  await connectToDatabase();

  const [
    pubCounts,
    relCounts,
    userCounts,
    totalPeople,
    totalCompanies,
    activeBanners,
    recentMovies,
    recentReviews,
    recentAuditLogs,
  ] = await Promise.all([
    MovieModel.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$publicationStatus", count: { $sum: 1 } } },
    ]),
    MovieModel.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$globalReleaseStatus", count: { $sum: 1 } } },
    ]),
    UserModel.aggregate<{
      _id: { role: string; status: string };
      count: number;
    }>([
      {
        $group: {
          _id: { role: "$role", status: "$status" },
          count: { $sum: 1 },
        },
      },
    ]),
    PersonModel.countDocuments(),
    CompanyModel.countDocuments(),
    BannerModel.countDocuments({ isActive: true }),
    MovieModel.find()
      .select(
        "title slug posterUrl publicationStatus globalReleaseStatus primaryReleaseDate runtime originCountryId filmIndustryId createdAt"
      )
      .populate("originCountryId", "code name")
      .populate("filmIndustryId", "name")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    ReviewModel.find()
      .select("title content status isSpoiler createdAt userId movieId")
      .populate("userId", "name email")
      .populate("movieId", "title slug")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    AuditLogModel.find()
      .select("action entityType entityId details timestamp adminId")
      .populate("adminId", "name email role")
      .sort({ timestamp: -1 })
      .limit(8)
      .lean(),
  ]);

  const pubMap = new Map(pubCounts.map((r) => [r._id, r.count]));
  const published = pubMap.get("PUBLISHED") ?? 0;
  const draft = pubMap.get("DRAFT") ?? 0;
  const archived = pubMap.get("ARCHIVED") ?? 0;

  const relMap = new Map(relCounts.map((r) => [r._id, r.count]));

  let totalRegistered = 0;
  let activeRegistered = 0;
  let totalAll = 0;
  let activeAll = 0;
  for (const row of userCounts) {
    totalAll += row.count;
    if (row._id.status === "ACTIVE") activeAll += row.count;
    if (row._id.role === "USER") {
      totalRegistered += row.count;
      if (row._id.status === "ACTIVE") activeRegistered += row.count;
    }
  }

  return {
    movies: {
      total: published + draft + archived,
      published,
      draft,
      archived,
      byReleaseStatus: {
        nowShowing: relMap.get("NOW_SHOWING") ?? 0,
        upcoming: relMap.get("UPCOMING") ?? 0,
        released: relMap.get("RELEASED") ?? 0,
        planned: relMap.get("PLANNED") ?? 0,
        postponed: relMap.get("POSTPONED") ?? 0,
        cancelled: relMap.get("CANCELLED") ?? 0,
      },
    },
    users: {
      totalRegistered,
      activeRegistered,
      totalAll,
      activeAll,
    },
    directory: {
      totalPeople,
      totalCompanies,
      activeBanners,
    },
    recentMovies,
    recentReviews,
    recentAuditLogs,
  };
}
