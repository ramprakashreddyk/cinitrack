"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/db/mongodb";
import {
  MOVIE_LANGUAGES,
  MOVIE_VERDICTS,
  MovieModel,
  type MovieLanguage,
  type MovieVerdict,
} from "@/lib/db/models/movie.model";
import { PersonModel } from "@/lib/db/models/person.model";
import { ProductionHouseModel } from "@/lib/db/models/production-house.model";
import { notifyFamilyMoviesAdded } from "@/lib/entity-resolver";
import { login, logout, isLoggedIn, checkPassword } from "@/lib/session";

export interface ActionState {
  error?: string;
  success?: boolean;
  created?: { id: string; name: string };
}

function parseOptionalNumber(value: FormDataEntryValue | null): number | null {
  if (value == null || value === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseOptionalId(value: FormDataEntryValue | null): string | null {
  const text = String(value ?? "").trim();
  return text || null;
}

function parseOptionalVerdict(
  value: FormDataEntryValue | null
): MovieVerdict | null {
  const text = String(value ?? "").trim();
  if (!text || text === "__auto__") return null;
  return (MOVIE_VERDICTS as readonly string[]).includes(text)
    ? (text as MovieVerdict)
    : null;
}

function parseOptionalLanguage(
  value: FormDataEntryValue | null
): MovieLanguage | null {
  const text = String(value ?? "").trim();
  if (!text || text === "__none__") return null;
  return (MOVIE_LANGUAGES as readonly string[]).includes(text)
    ? (text as MovieLanguage)
    : null;
}

function readText(formData: FormData, field: string): string {
  return String(formData.get(field) ?? "").trim();
}

function isDuplicateKeyError(error: unknown): boolean {
  return Boolean(
    error && typeof error === "object" && "code" in error && error.code === 11000
  );
}

export async function loginAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    return { error: "Incorrect password." };
  }

  await login();

  const next = String(formData.get("next") ?? "/movies");
  redirect(next.startsWith("/") ? next : "/movies");
}

export async function logoutAction(): Promise<void> {
  await logout();
  redirect("/login");
}

export async function addMovieAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await isLoggedIn())) {
    redirect("/login");
  }

  const title = readText(formData, "title");
  const releaseDateRaw = readText(formData, "releaseDate");

  if (!title || !releaseDateRaw) {
    return { error: "Movie name and release date are required." };
  }

  await connectToDatabase();
  const genresRaw = readText(formData, "genres");
  const genres = genresRaw
    ? genresRaw
        .split(",")
        .map((g) => g.trim())
        .filter(Boolean)
    : [];

  const created = await MovieModel.create({
    title,
    actorId: parseOptionalId(formData.get("actorId")),
    actressId: parseOptionalId(formData.get("actressId")),
    directorId: parseOptionalId(formData.get("directorId")),
    musicDirectorId: parseOptionalId(formData.get("musicDirectorId")),
    productionHouseId: parseOptionalId(formData.get("productionHouseId")),
    releaseDate: new Date(releaseDateRaw),
    targetCollection: parseOptionalNumber(formData.get("targetCollection")),
    verdict: parseOptionalVerdict(formData.get("verdict")),
    language: parseOptionalLanguage(formData.get("language")),
    tmdbId: parseOptionalNumber(formData.get("tmdbId")),
    posterUrl: parseOptionalId(formData.get("posterUrl")),
    backdropUrl: parseOptionalId(formData.get("backdropUrl")),
    trailerKey: parseOptionalId(formData.get("trailerKey")),
    overview: parseOptionalId(formData.get("overview")),
    tagline: parseOptionalId(formData.get("tagline")),
    runtime: parseOptionalNumber(formData.get("runtime")),
    genres,
    certification: parseOptionalId(formData.get("certification")),
    tmdbRating: parseOptionalNumber(formData.get("tmdbRating")),
  });

  if (formData.get("notifyFamily") !== "off") {
    await notifyFamilyMoviesAdded({
      titles: [title],
      url: `/movies/${created._id.toString()}`,
    }).catch(() => {});
  }

  revalidatePath("/");
  revalidatePath("/movies");
  revalidatePath("/directors");
  revalidatePath("/calendar");
  redirect("/movies");
}

export async function updateMovieAction(
  id: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await isLoggedIn())) {
    redirect("/login");
  }

  const title = readText(formData, "title");
  const releaseDateRaw = readText(formData, "releaseDate");

  if (!title || !releaseDateRaw) {
    return { error: "Movie name and release date are required." };
  }

  await connectToDatabase();
  await MovieModel.findByIdAndUpdate(id, {
    title,
    actorId: parseOptionalId(formData.get("actorId")),
    actressId: parseOptionalId(formData.get("actressId")),
    directorId: parseOptionalId(formData.get("directorId")),
    productionHouseId: parseOptionalId(formData.get("productionHouseId")),
    releaseDate: new Date(releaseDateRaw),
    targetCollection: parseOptionalNumber(formData.get("targetCollection")),
    verdict: parseOptionalVerdict(formData.get("verdict")),
    language: parseOptionalLanguage(formData.get("language")),
  });

  revalidatePath("/");
  revalidatePath("/movies");
  revalidatePath(`/movies/${id}`);
  revalidatePath("/directors");
  redirect("/movies");
}

export async function deleteMovieAction(id: string): Promise<void> {
  if (!(await isLoggedIn())) {
    redirect("/login");
  }

  await connectToDatabase();
  await MovieModel.findByIdAndDelete(id);

  revalidatePath("/");
  revalidatePath("/movies");
  redirect("/movies");
}

export async function addDailyCollectionAction(
  movieId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await isLoggedIn())) {
    redirect("/login");
  }

  const dateRaw = readText(formData, "date");
  const amount = parseOptionalNumber(formData.get("amount"));

  if (!dateRaw || amount == null) {
    return { error: "Date and collection amount (Cr) are required." };
  }

  await connectToDatabase();
  const movie = await MovieModel.findById(movieId).lean<{
    dailyCollections?: { _id: unknown; date: Date }[];
  } | null>();
  if (!movie) {
    return { error: "Movie not found." };
  }

  const targetDateKey = new Date(dateRaw).toISOString().slice(0, 10);
  const duplicate = (movie.dailyCollections ?? []).some(
    (entry) => new Date(entry.date).toISOString().slice(0, 10) === targetDateKey
  );
  if (duplicate) {
    return { error: "A collection entry for this date already exists. Edit it instead." };
  }

  await MovieModel.findByIdAndUpdate(movieId, {
    $push: { dailyCollections: { date: new Date(dateRaw), amount } },
  });

  revalidatePath("/");
  revalidatePath("/movies");
  revalidatePath(`/movies/${movieId}`);
  redirect(`/movies/edit/${movieId}`);
}

export async function updateDailyCollectionAction(
  movieId: string,
  entryId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await isLoggedIn())) {
    redirect("/login");
  }

  const dateRaw = readText(formData, "date");
  const amount = parseOptionalNumber(formData.get("amount"));

  if (!dateRaw || amount == null) {
    return { error: "Date and collection amount (Cr) are required." };
  }

  await connectToDatabase();
  const movie = await MovieModel.findById(movieId).lean<{
    dailyCollections?: { _id: { toString(): string }; date: Date }[];
  } | null>();
  if (!movie) {
    return { error: "Movie not found." };
  }

  const targetDateKey = new Date(dateRaw).toISOString().slice(0, 10);
  const duplicate = (movie.dailyCollections ?? []).some(
    (entry) =>
      entry._id.toString() !== entryId &&
      new Date(entry.date).toISOString().slice(0, 10) === targetDateKey
  );
  if (duplicate) {
    return { error: "Another entry already exists for this date." };
  }

  await MovieModel.updateOne(
    { _id: movieId, "dailyCollections._id": entryId },
    {
      $set: {
        "dailyCollections.$.date": new Date(dateRaw),
        "dailyCollections.$.amount": amount,
      },
    }
  );

  revalidatePath("/");
  revalidatePath("/movies");
  revalidatePath(`/movies/${movieId}`);
  redirect(`/movies/edit/${movieId}`);
}

export async function quickAddDailyCollectionAction(
  movieId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await isLoggedIn())) {
    return { error: "Please log in first." };
  }

  const dateRaw = readText(formData, "date");
  const amount = parseOptionalNumber(formData.get("amount"));

  if (!dateRaw || amount == null || amount < 0) {
    return { error: "Date and valid collection amount (Cr) are required." };
  }

  await connectToDatabase();
  const movie = await MovieModel.findById(movieId).lean<{
    dailyCollections?: { _id: unknown; date: Date }[];
  } | null>();
  if (!movie) {
    return { error: "Movie not found." };
  }

  const targetDateKey = new Date(dateRaw).toISOString().slice(0, 10);
  const duplicate = (movie.dailyCollections ?? []).some(
    (entry) => new Date(entry.date).toISOString().slice(0, 10) === targetDateKey
  );
  if (duplicate) {
    return { error: "An entry for this date already exists." };
  }

  await MovieModel.findByIdAndUpdate(movieId, {
    $push: { dailyCollections: { date: new Date(dateRaw), amount } },
  });

  revalidatePath("/");
  revalidatePath("/movies");
  revalidatePath(`/movies/${movieId}`);
  revalidatePath("/leaderboard");
  return { success: true };
}

export async function deleteDailyCollectionAction(
  movieId: string,
  entryId: string
): Promise<void> {
  if (!(await isLoggedIn())) {
    redirect("/login");
  }

  await connectToDatabase();
  await MovieModel.findByIdAndUpdate(movieId, {
    $pull: { dailyCollections: { _id: entryId } },
  });

  revalidatePath("/");
  revalidatePath("/movies");
  redirect(`/movies/edit/${movieId}`);
}

export async function addPersonAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await isLoggedIn())) {
    redirect("/login");
  }

  const name = readText(formData, "name");
  if (!name) {
    return { error: "Name is required." };
  }

  await connectToDatabase();
  try {
    await PersonModel.create({ name });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return { error: "This person already exists." };
    }
    throw error;
  }

  revalidatePath("/people");
  redirect("/people");
}

export async function createPersonAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await isLoggedIn())) {
    redirect("/login");
  }

  const name = readText(formData, "name");
  if (!name) {
    return { error: "Name is required." };
  }

  await connectToDatabase();
  try {
    const person = await PersonModel.create({ name });
    revalidatePath("/people");
    return { created: { id: person._id.toString(), name: person.name } };
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return { error: "This person already exists." };
    }
    throw error;
  }
}

export async function deletePersonAction(
  id: string,
  _prevState: ActionState,
  _formData: FormData
): Promise<ActionState> {
  if (!(await isLoggedIn())) {
    redirect("/login");
  }

  await connectToDatabase();
  const inUse = await MovieModel.exists({
    $or: [{ actorId: id }, { actressId: id }, { directorId: id }],
  });
  if (inUse) {
    return { error: "Cannot delete — this person is used by a movie." };
  }

  await PersonModel.findByIdAndDelete(id);
  revalidatePath("/people");
  redirect("/people");
}

export async function renamePersonAction(
  id: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await isLoggedIn())) {
    redirect("/login");
  }

  const name = readText(formData, "name");
  if (!name) {
    return { error: "Name is required." };
  }

  await connectToDatabase();
  try {
    await PersonModel.findByIdAndUpdate(id, { name });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return { error: "This person already exists." };
    }
    throw error;
  }

  revalidatePath("/people");
  revalidatePath("/");
  revalidatePath("/movies");
  redirect("/people");
}

export async function addProductionHouseAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await isLoggedIn())) {
    redirect("/login");
  }

  const name = readText(formData, "name");
  if (!name) {
    return { error: "Name is required." };
  }

  await connectToDatabase();
  try {
    await ProductionHouseModel.create({ name });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return { error: "This production house already exists." };
    }
    throw error;
  }

  revalidatePath("/production-houses");
  redirect("/production-houses");
}

export async function createProductionHouseAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await isLoggedIn())) {
    redirect("/login");
  }

  const name = readText(formData, "name");
  if (!name) {
    return { error: "Name is required." };
  }

  await connectToDatabase();
  try {
    const productionHouse = await ProductionHouseModel.create({ name });
    revalidatePath("/production-houses");
    return { created: { id: productionHouse._id.toString(), name: productionHouse.name } };
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return { error: "This production house already exists." };
    }
    throw error;
  }
}

export async function deleteProductionHouseAction(
  id: string,
  _prevState: ActionState,
  _formData: FormData
): Promise<ActionState> {
  if (!(await isLoggedIn())) {
    redirect("/login");
  }

  await connectToDatabase();
  const inUse = await MovieModel.exists({ productionHouseId: id });
  if (inUse) {
    return { error: "Cannot delete — this production house is used by a movie." };
  }

  await ProductionHouseModel.findByIdAndDelete(id);
  revalidatePath("/production-houses");
  redirect("/production-houses");
}

export async function renameProductionHouseAction(
  id: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await isLoggedIn())) {
    redirect("/login");
  }

  const name = readText(formData, "name");
  if (!name) {
    return { error: "Name is required." };
  }

  await connectToDatabase();
  try {
    await ProductionHouseModel.findByIdAndUpdate(id, { name });
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return { error: "This production house already exists." };
    }
    throw error;
  }

  revalidatePath("/production-houses");
  revalidatePath("/");
  revalidatePath("/movies");
  redirect("/production-houses");
}

interface BulkMovieInput {
  title?: string;
  releaseDate?: string;
  verdict?: string;
  collection?: string | number | null;
}

export async function bulkAddDirectorMoviesAction(
  directorId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!(await isLoggedIn())) {
    redirect("/login");
  }

  const rawEntries = String(formData.get("entries") ?? "");
  let parsed: BulkMovieInput[];
  try {
    parsed = JSON.parse(rawEntries) as BulkMovieInput[];
  } catch {
    return { error: "Invalid movie entries payload." };
  }

  if (!Array.isArray(parsed)) {
    return { error: "Invalid movie entries payload." };
  }

  const validDocs: {
    title: string;
    directorId: string;
    releaseDate: Date;
    verdict: MovieVerdict | null;
    dailyCollections: { date: Date; amount: number }[];
  }[] = [];

  for (const row of parsed) {
    const title = String(row.title ?? "").trim();
    const dateRaw = String(row.releaseDate ?? "").trim();
    if (!title && !dateRaw) continue;
    if (!title || !dateRaw) {
      return {
        error: "Every filled movie row must include both a title and a release date.",
      };
    }

    const releaseDate = new Date(dateRaw);
    if (Number.isNaN(releaseDate.getTime())) {
      return { error: `Invalid release date for "${title}".` };
    }

    const rawVerdict = String(row.verdict ?? "").trim();
    const verdict = (MOVIE_VERDICTS as readonly string[]).includes(rawVerdict)
      ? (rawVerdict as MovieVerdict)
      : null;

    const amount =
      row.collection !== undefined && row.collection !== null && row.collection !== ""
        ? Number(row.collection)
        : null;

    validDocs.push({
      title,
      directorId,
      releaseDate,
      verdict,
      dailyCollections:
        amount != null && Number.isFinite(amount) && amount >= 0
          ? [{ date: releaseDate, amount }]
          : [],
    });
  }

  if (validDocs.length === 0) {
    return { error: "Add at least one movie before saving." };
  }

  await connectToDatabase();
  await MovieModel.insertMany(validDocs);

  revalidatePath("/");
  revalidatePath("/movies");
  revalidatePath("/leaderboard");
  revalidatePath("/directors");
  revalidatePath(`/directors/${directorId}`);
  redirect(`/directors/${directorId}`);
}
