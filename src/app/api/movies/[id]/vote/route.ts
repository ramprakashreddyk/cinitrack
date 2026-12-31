import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/db/mongodb";
import { MovieModel } from "@/lib/db/models/movie.model";

const VOTE_FIELDS = {
  mustWatch: "familyVotes.mustWatch",
  good: "familyVotes.good",
  waitOtt: "familyVotes.waitOtt",
} as const;

type VoteChoice = keyof typeof VOTE_FIELDS;

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid movie ID" }, { status: 400 });
  }

  let body: { choice?: string; previousChoice?: string | null };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const choice = body.choice as VoteChoice | undefined;
  if (!choice || !(choice in VOTE_FIELDS)) {
    return NextResponse.json({ error: "Invalid vote choice" }, { status: 400 });
  }

  const inc: Record<string, number> = { [VOTE_FIELDS[choice]]: 1 };
  const prev = body.previousChoice as VoteChoice | undefined;
  if (prev && prev !== choice && prev in VOTE_FIELDS) {
    inc[VOTE_FIELDS[prev]] = -1;
  }

  await connectToDatabase();
  const updated = await MovieModel.findByIdAndUpdate(
    id,
    { $inc: inc },
    { new: true }
  )
    .select("familyVotes")
    .lean<{ familyVotes?: { mustWatch?: number; good?: number; waitOtt?: number } } | null>();

  if (!updated) {
    return NextResponse.json({ error: "Movie not found" }, { status: 404 });
  }

  const votes = {
    mustWatch: Math.max(0, updated.familyVotes?.mustWatch ?? 0),
    good: Math.max(0, updated.familyVotes?.good ?? 0),
    waitOtt: Math.max(0, updated.familyVotes?.waitOtt ?? 0),
  };

  revalidatePath(`/movies/${id}`);

  return NextResponse.json({ familyVotes: votes });
}
