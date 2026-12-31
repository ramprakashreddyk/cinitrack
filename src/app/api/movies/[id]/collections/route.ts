import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/db/mongodb";
import { MovieModel } from "@/lib/db/models/movie.model";
import { isLoggedIn } from "@/lib/session";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isLoggedIn())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid movie ID" }, { status: 400 });
  }

  let body: {
    date?: string;
    amount?: number | string;
    targetCollection?: number | string | null;
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  await connectToDatabase();
  const movie = await MovieModel.findById(id);
  if (!movie) {
    return NextResponse.json({ error: "Movie not found" }, { status: 404 });
  }

  if (body.targetCollection !== undefined) {
    if (body.targetCollection === null || body.targetCollection === "") {
      movie.targetCollection = null;
    } else {
      const parsedTarget = Number(body.targetCollection);
      if (!Number.isFinite(parsedTarget) || parsedTarget < 0) {
        return NextResponse.json(
          { error: "Breakeven target must be 0 or greater." },
          { status: 400 }
        );
      }
      movie.targetCollection = parsedTarget;
    }
  }

  if (body.date !== undefined && body.amount !== undefined) {
    const dateRaw = String(body.date).trim();
    const parsedAmount = Number(body.amount);
    if (!dateRaw || !Number.isFinite(parsedAmount) || parsedAmount < 0) {
      return NextResponse.json(
        { error: "Valid date and non-negative collection (Cr) are required." },
        { status: 400 }
      );
    }

    const parsedDate = new Date(dateRaw);
    if (Number.isNaN(parsedDate.getTime())) {
      return NextResponse.json({ error: "Invalid date." }, { status: 400 });
    }

    const targetDateKey = parsedDate.toISOString().slice(0, 10);
    const existingEntry = movie.dailyCollections.find(
      (entry: { date: Date }) =>
        new Date(entry.date).toISOString().slice(0, 10) === targetDateKey
    );

    if (existingEntry) {
      existingEntry.amount = parsedAmount;
    } else {
      movie.dailyCollections.push({
        _id: new mongoose.Types.ObjectId(),
        date: parsedDate,
        amount: parsedAmount,
      });
    }
  }

  await movie.save();

  const sorted = [...movie.dailyCollections]
    .map((e: { _id: { toString(): string }; date: Date; amount: number }) => ({
      id: e._id.toString(),
      date: new Date(e.date).toISOString(),
      amount: e.amount,
    }))
    .sort((a, b) => b.date.localeCompare(a.date));

  const achievedCollection = sorted.length
    ? sorted.reduce((sum, e) => sum + e.amount, 0)
    : null;

  revalidatePath("/");
  revalidatePath("/movies");
  revalidatePath(`/movies/${id}`);
  revalidatePath("/leaderboard");
  revalidatePath("/compare");
  revalidatePath("/directors");
  revalidatePath("/calendar");

  return NextResponse.json({
    ok: true,
    targetCollection: movie.targetCollection ?? null,
    achievedCollection,
    dailyCollections: sorted,
  });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isLoggedIn())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid movie ID" }, { status: 400 });
  }

  let body: { entryId?: string };
  try {
    body = (await request.json()) as { entryId?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.entryId) {
    return NextResponse.json({ error: "entryId is required" }, { status: 400 });
  }

  await connectToDatabase();
  await MovieModel.findByIdAndUpdate(id, {
    $pull: { dailyCollections: { _id: body.entryId } },
  });

  revalidatePath("/");
  revalidatePath("/movies");
  revalidatePath(`/movies/${id}`);
  revalidatePath("/leaderboard");

  return NextResponse.json({ ok: true });
}
