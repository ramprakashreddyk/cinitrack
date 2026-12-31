import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { MovieModel } from "@/lib/db/models/movie.model";
import { WeeklyNotificationModel } from "@/lib/db/models/notification.model";
import { sendPushNotification } from "@/lib/push";
import { isLoggedIn } from "@/lib/session";
import {
  fetchTmdbMovieFullDetails,
  fetchWeeklyTmdbReleases,
  getTmdbApiKey,
  getWeekDateRange,
} from "@/lib/tmdb";

async function isAuthorizedCron(request: NextRequest): Promise<boolean> {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get("authorization");
  const querySecret = request.nextUrl.searchParams.get("secret");

  if (
    cronSecret &&
    (authHeader === `Bearer ${cronSecret}` || querySecret === cronSecret)
  ) {
    return true;
  }

  return isLoggedIn();
}

async function runWeeklyCheck() {
  await connectToDatabase();
  const { startDate, endDate, weekKey } = getWeekDateRange(0);
  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  const summary: {
    weekKey: string;
    familyDigestSent: boolean;
    adminReviewSent: boolean;
    tmdbNewCount: number;
    publishedThisWeekCount: number;
    ottDropsSent: number;
  } = {
    weekKey,
    familyDigestSent: false,
    adminReviewSent: false,
    tmdbNewCount: 0,
    publishedThisWeekCount: 0,
    ottDropsSent: 0,
  };

  // 1. Check already-published movies for this week -> notify family once per week
  const weekMovies = await MovieModel.find({
    releaseDate: { $gte: start, $lte: end },
  })
    .select("title")
    .lean<{ title: string }[]>();

  summary.publishedThisWeekCount = weekMovies.length;

  if (weekMovies.length > 0) {
    const alreadyNotified = await WeeklyNotificationModel.exists({
      weekKey,
      type: "weekly-digest",
    });

    if (!alreadyNotified) {
      const names = weekMovies
        .slice(0, 4)
        .map((m) => m.title)
        .join(", ");
      const extra =
        weekMovies.length > 4 ? ` +${weekMovies.length - 4} more` : "";
      const title = `🍿 This Week in Theaters (${weekMovies.length})`;
      const body = `${names}${extra} — tap to track collections!`;

      await WeeklyNotificationModel.create({
        title,
        body,
        url: "/movies?status=upcoming",
        weekKey,
        type: "weekly-digest",
        movieCount: weekMovies.length,
        adminOnly: false,
      });

      await sendPushNotification(
        {
          title,
          body,
          url: "/movies?status=upcoming",
          tag: `weekly-digest-${weekKey}`,
        },
        "all"
      );
      summary.familyDigestSent = true;
    }
  }

  // 2. Check TMDB for new unimported releases this week -> notify admin to review
  if (getTmdbApiKey()) {
    try {
      const candidates = await fetchWeeklyTmdbReleases({ startDate, endDate });
      const newOnes = candidates.filter((m) => !m.alreadyExists);
      summary.tmdbNewCount = newOnes.length;

      if (newOnes.length > 0) {
        const alreadyAdminNotified = await WeeklyNotificationModel.exists({
          weekKey,
          type: "admin-review",
        });

        if (!alreadyAdminNotified) {
          const preview = newOnes
            .slice(0, 3)
            .map((m) => m.title)
            .join(", ");
          const title = `🎬 ${newOnes.length} Upcoming Releases Ready to Import`;
          const body = `Found for this week: ${preview}. Open Movies to review & publish.`;

          await WeeklyNotificationModel.create({
            title,
            body,
            url: "/movies?import=1",
            weekKey,
            type: "admin-review",
            movieCount: newOnes.length,
            adminOnly: true,
          });

          await sendPushNotification(
            {
              title,
              body,
              url: "/movies?import=1",
              tag: `admin-review-${weekKey}`,
            },
            "admin"
          );
          summary.adminReviewSent = true;
        }
      }
    } catch {
      // TMDB errors shouldn't fail the family weekly digest
    }

    // 3. Check released movies for new India OTT streaming drops
    try {
      const candidatesForOtt = await MovieModel.find({
        releaseDate: { $lte: new Date() },
        tmdbId: { $ne: null },
        "ottProviders.type": { $ne: "stream" },
      })
        .sort({ releaseDate: -1 })
        .limit(15)
        .lean<{ _id: { toString(): string }; title: string; tmdbId: number }[]>();

      for (const m of candidatesForOtt) {
        try {
          const details = await fetchTmdbMovieFullDetails(m.tmdbId);
          const streamProviders = details.ottProviders.filter(
            (p) => p.type === "stream"
          );
          if (streamProviders.length === 0) continue;

          await MovieModel.updateOne(
            { _id: m._id },
            { $set: { ottProviders: details.ottProviders } }
          );

          const providerNames = streamProviders.map((p) => p.name).join(", ");
          const movieId = m._id.toString();
          const title = `📺 ${m.title} is now on OTT!`;
          const body = `Now streaming on ${providerNames} in India.`;

          await WeeklyNotificationModel.create({
            title,
            body,
            url: `/movies/${movieId}`,
            weekKey,
            type: "new-releases",
            movieCount: 1,
            adminOnly: false,
          });

          await sendPushNotification(
            {
              title,
              body,
              url: `/movies/${movieId}`,
              tag: `ott-drop-${movieId}`,
            },
            "all"
          );
          summary.ottDropsSent += 1;
        } catch {
          // Skip individual movie TMDB lookup failures
        }
      }
    } catch {
      // Ignore OTT scan errors
    }
  }

  return summary;
}

export async function GET(request: NextRequest) {
  if (!(await isAuthorizedCron(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const summary = await runWeeklyCheck();
  return NextResponse.json({ ok: true, ...summary });
}

export async function POST(request: NextRequest) {
  if (!(await isAuthorizedCron(request))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const summary = await runWeeklyCheck();
  return NextResponse.json({ ok: true, ...summary });
}
