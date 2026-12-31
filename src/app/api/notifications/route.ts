import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { WeeklyNotificationModel } from "@/lib/db/models/notification.model";
import { MovieModel } from "@/lib/db/models/movie.model";
import { isLoggedIn } from "@/lib/session";
import { getWeekDateRange } from "@/lib/tmdb";
import { sendPushNotification } from "@/lib/push";

export async function GET() {
  const loggedIn = await isLoggedIn();
  await connectToDatabase();

  const filter = loggedIn ? {} : { adminOnly: false };
  const notifications = await WeeklyNotificationModel.find(filter)
    .sort({ createdAt: -1 })
    .limit(15)
    .lean<
      {
        _id: { toString(): string };
        title: string;
        body: string;
        url: string;
        weekKey: string;
        type: string;
        movieCount: number;
        adminOnly: boolean;
        createdAt: Date;
      }[]
    >();

  const { startDate, endDate } = getWeekDateRange(0);
  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  const thisWeekMovies = await MovieModel.find({
    releaseDate: { $gte: start, $lte: end },
  })
    .sort({ releaseDate: 1 })
    .select("title releaseDate language")
    .lean<{ _id: { toString(): string }; title: string; releaseDate: Date; language?: string | null }[]>();

  return NextResponse.json({
    notifications: notifications.map((n) => ({
      id: n._id.toString(),
      title: n.title,
      body: n.body,
      url: n.url,
      weekKey: n.weekKey,
      type: n.type,
      movieCount: n.movieCount,
      adminOnly: n.adminOnly,
      createdAt: n.createdAt.toISOString(),
    })),
    thisWeekMovies: thisWeekMovies.map((m) => ({
      id: m._id.toString(),
      title: m.title,
      releaseDate: m.releaseDate.toISOString().slice(0, 10),
      language: m.language ?? null,
    })),
  });
}

export async function POST(request: NextRequest) {
  if (!(await isLoggedIn())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { title?: string; message?: string; url?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    body = {};
  }

  await connectToDatabase();
  const { startDate, endDate, weekKey } = getWeekDateRange(0);
  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  const thisWeekMovies = await MovieModel.find({
    releaseDate: { $gte: start, $lte: end },
  })
    .select("title")
    .lean<{ title: string }[]>();

  const title =
    body.title?.trim() ||
    (thisWeekMovies.length > 0
      ? `🍿 This Week's Releases (${thisWeekMovies.length})`
      : "🎬 Box Office Weekly Check-In");

  const defaultBody =
    thisWeekMovies.length > 0
      ? `${thisWeekMovies
          .slice(0, 4)
          .map((m) => m.title)
          .join(", ")}${
          thisWeekMovies.length > 4 ? ` +${thisWeekMovies.length - 4} more` : ""
        }`
      : "Check out what's Now Showing and Upcoming on Box Office!";

  const notifBody = body.message?.trim() || defaultBody;
  const url = body.url?.trim() || "/";

  await WeeklyNotificationModel.create({
    title,
    body: notifBody,
    url,
    weekKey,
    type: "weekly-digest",
    movieCount: thisWeekMovies.length,
    adminOnly: false,
  });

  const pushResult = await sendPushNotification(
    {
      title,
      body: notifBody,
      url,
      tag: `manual-weekly-${weekKey}`,
    },
    "all"
  );

  return NextResponse.json({ ok: true, pushResult });
}
