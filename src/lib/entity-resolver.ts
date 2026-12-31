import type { Types } from "mongoose";
import { connectToDatabase } from "@/lib/db/mongodb";
import { PersonModel } from "@/lib/db/models/person.model";
import { ProductionHouseModel } from "@/lib/db/models/production-house.model";
import { WeeklyNotificationModel } from "@/lib/db/models/notification.model";
import { sendPushNotification } from "@/lib/push";
import { getWeekDateRange } from "@/lib/tmdb";

export async function resolvePersonId(
  name?: string | null,
  photoUrl?: string | null
): Promise<Types.ObjectId | null> {
  const clean = name?.trim();
  if (!clean) return null;

  await connectToDatabase();
  const existing = await PersonModel.findOne({ name: clean })
    .collation({ locale: "en", strength: 2 })
    .select("_id photoUrl")
    .lean<{ _id: Types.ObjectId; photoUrl?: string | null } | null>();

  if (existing) {
    if (photoUrl && !existing.photoUrl) {
      await PersonModel.updateOne(
        { _id: existing._id },
        { $set: { photoUrl } }
      ).catch(() => {});
    }
    return existing._id;
  }

  try {
    const created = await PersonModel.create({
      name: clean,
      photoUrl: photoUrl ?? null,
    });
    return created._id;
  } catch {
    const retry = await PersonModel.findOne({ name: clean })
      .collation({ locale: "en", strength: 2 })
      .select("_id")
      .lean<{ _id: Types.ObjectId } | null>();
    return retry?._id ?? null;
  }
}

export async function resolveProductionHouseId(
  name?: string | null
): Promise<Types.ObjectId | null> {
  const clean = name?.trim();
  if (!clean) return null;

  await connectToDatabase();
  const existing = await ProductionHouseModel.findOne({ name: clean })
    .collation({ locale: "en", strength: 2 })
    .select("_id")
    .lean<{ _id: Types.ObjectId } | null>();
  if (existing) return existing._id;

  try {
    const created = await ProductionHouseModel.create({ name: clean });
    return created._id;
  } catch {
    const retry = await ProductionHouseModel.findOne({ name: clean })
      .collation({ locale: "en", strength: 2 })
      .select("_id")
      .lean<{ _id: Types.ObjectId } | null>();
    return retry?._id ?? null;
  }
}

export async function notifyFamilyMoviesAdded(options: {
  titles: string[];
  url?: string;
}) {
  const titles = options.titles.map((t) => t.trim()).filter(Boolean);
  if (titles.length === 0) {
    return { sent: 0, failed: 0, removed: 0 };
  }

  await connectToDatabase();
  const { weekKey } = getWeekDateRange(0);
  const preview = titles.slice(0, 3).join(", ");
  const extra = titles.length - 3;
  const suffix = extra > 0 ? ` +${extra} more` : "";
  const notifTitle =
    titles.length === 1
      ? `🎬 New Movie Added: ${titles[0]}`
      : `🎬 ${titles.length} New Movies Added`;
  const notifBody =
    titles.length === 1
      ? "Tap to view details, trailer & box office tracking."
      : `${preview}${suffix} — tap to view on Box Office.`;

  const targetUrl = options.url || "/movies?status=upcoming";

  await WeeklyNotificationModel.create({
    title: notifTitle,
    body: notifBody,
    url: targetUrl,
    weekKey,
    type: "new-releases",
    movieCount: titles.length,
    adminOnly: false,
  });

  return sendPushNotification(
    {
      title: notifTitle,
      body: notifBody,
      url: targetUrl,
      tag: `added-${Date.now()}`,
    },
    "all"
  );
}
