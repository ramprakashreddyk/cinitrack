import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/db/mongodb";
import { MovieModel } from "@/lib/db/models/movie.model";

const STATUS_FIELDS = {
  watched: "familyStatus.watched",
  planning: "familyStatus.planning",
} as const;

type WatchStatus = keyof typeof STATUS_FIELDS;

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid movie ID" }, { status: 400 });
  }

  let body: { status?: string | null; previousStatus?: string | null };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const nextStatus = body.status as WatchStatus | null | undefined;
  const prevStatus = body.previousStatus as WatchStatus | null | undefined;

  const inc: Record<string, number> = {};
  if (nextStatus && nextStatus in STATUS_FIELDS && nextStatus !== prevStatus) {
    inc[STATUS_FIELDS[nextStatus]] = 1;
  }
  if (prevStatus && prevStatus in STATUS_FIELDS && prevStatus !== nextStatus) {
    inc[STATUS_FIELDS[prevStatus]] = -1;
  }

  if (Object.keys(inc).length === 0) {
    return NextResponse.json({ error: "No status change" }, { status: 400 });
  }

  await connectToDatabase();
  const updated = await MovieModel.findByIdAndUpdate(
    id,
    { $inc: inc },
    { new: true }
  )
    .select("familyStatus")
    .lean<{ familyStatus?: { watched?: number; planning?: number } } | null>();

  if (!updated) {
    return NextResponse.json({ error: "Movie not found" }, { status: 404 });
  }

  const familyStatus = {
    watched: Math.max(0, updated.familyStatus?.watched ?? 0),
    planning: Math.max(0, updated.familyStatus?.planning ?? 0),
  };

  revalidatePath(`/movies/${id}`);

  return NextResponse.json({ familyStatus });
}
