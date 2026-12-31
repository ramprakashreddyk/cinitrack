import { sendNotification, setVapidDetails } from "web-push";
import { connectToDatabase } from "@/lib/db/mongodb";
import { PushSubscriptionModel } from "@/lib/db/models/push-subscription.model";

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

function configureWebPush(): boolean {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  const subject =
    process.env.VAPID_SUBJECT?.trim() || "mailto:admin@cinetrack.local";

  if (!publicKey || !privateKey) {
    return false;
  }

  setVapidDetails(subject, publicKey, privateKey);
  return true;
}

export function getVapidPublicKey(): string | null {
  return process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim() || null;
}

export async function sendPushNotification(
  payload: PushPayload,
  target: "all" | "admin" = "all"
): Promise<{ sent: number; failed: number; removed: number }> {
  if (!configureWebPush()) {
    return { sent: 0, failed: 0, removed: 0 };
  }

  await connectToDatabase();
  const filter = target === "admin" ? { isAdmin: true } : {};
  const subscriptions = await PushSubscriptionModel.find(filter).lean<
    {
      _id: unknown;
      endpoint: string;
      keys: { p256dh: string; auth: string };
    }[]
  >();

  if (subscriptions.length === 0) {
    return { sent: 0, failed: 0, removed: 0 };
  }

  const serialized = JSON.stringify({
    title: payload.title,
    body: payload.body,
    url: payload.url || "/",
    tag: payload.tag || "cinetrack-weekly",
  });

  let sent = 0;
  let failed = 0;
  const expiredEndpoints: string[] = [];

  await Promise.all(
    subscriptions.map(async (sub) => {
      try {
        await sendNotification(
          {
            endpoint: sub.endpoint,
            keys: sub.keys,
          },
          serialized
        );
        sent += 1;
      } catch (err: unknown) {
        failed += 1;
        const statusCode =
          err && typeof err === "object" && "statusCode" in err
            ? Number((err as { statusCode: unknown }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          expiredEndpoints.push(sub.endpoint);
        }
      }
    })
  );

  if (expiredEndpoints.length > 0) {
    await PushSubscriptionModel.deleteMany({
      endpoint: { $in: expiredEndpoints },
    });
  }

  return { sent, failed, removed: expiredEndpoints.length };
}
