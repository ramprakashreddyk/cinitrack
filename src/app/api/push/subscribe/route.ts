import { NextResponse, type NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { PushSubscriptionModel } from "@/lib/db/models/push-subscription.model";
import { getVapidPublicKey } from "@/lib/push";
import { isLoggedIn } from "@/lib/session";

export async function GET() {
  const loggedIn = await isLoggedIn();
  await connectToDatabase();
  const count = loggedIn ? await PushSubscriptionModel.countDocuments() : 0;

  return NextResponse.json({
    vapidPublicKey: getVapidPublicKey(),
    subscribedCount: count,
  });
}

export async function POST(request: NextRequest) {
  let body: {
    endpoint?: string;
    keys?: { p256dh?: string; auth?: string };
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const endpoint = body.endpoint?.trim();
  const p256dh = body.keys?.p256dh?.trim();
  const auth = body.keys?.auth?.trim();

  if (!endpoint || !p256dh || !auth) {
    return NextResponse.json(
      { error: "Missing push subscription endpoint or keys." },
      { status: 400 }
    );
  }

  const loggedIn = await isLoggedIn();
  const userAgent = request.headers.get("user-agent") ?? null;

  await connectToDatabase();
  await PushSubscriptionModel.findOneAndUpdate(
    { endpoint },
    {
      endpoint,
      keys: { p256dh, auth },
      isAdmin: loggedIn,
      userAgent,
    },
    { upsert: true, new: true }
  );

  return NextResponse.json({ ok: true, isAdmin: loggedIn });
}

export async function DELETE(request: NextRequest) {
  let body: { endpoint?: string };
  try {
    body = (await request.json()) as { endpoint?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const endpoint = body.endpoint?.trim();
  if (!endpoint) {
    return NextResponse.json({ error: "Endpoint is required." }, { status: 400 });
  }

  await connectToDatabase();
  await PushSubscriptionModel.deleteOne({ endpoint });
  return NextResponse.json({ ok: true });
}
