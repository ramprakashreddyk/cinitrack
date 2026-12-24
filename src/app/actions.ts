"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { connectToDatabase } from "@/lib/db/mongodb";
import { MovieModel } from "@/lib/db/models/movie.model";
import { PersonModel } from "@/lib/db/models/person.model";
import { ProductionHouseModel } from "@/lib/db/models/production-house.model";
import { login, logout, isLoggedIn, checkPassword } from "@/lib/session";

export interface ActionState {
  error?: string;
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
  await MovieModel.create({
    title,
    actorId: parseOptionalId(formData.get("actorId")),
    actressId: parseOptionalId(formData.get("actressId")),
    directorId: parseOptionalId(formData.get("directorId")),
    productionHouseId: parseOptionalId(formData.get("productionHouseId")),
    releaseDate: new Date(releaseDateRaw),
    targetCollection: parseOptionalNumber(formData.get("targetCollection")),
  });

  revalidatePath("/");
  revalidatePath("/movies");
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
  });

  revalidatePath("/");
  revalidatePath("/movies");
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
  await MovieModel.findByIdAndUpdate(movieId, {
    $push: { dailyCollections: { date: new Date(dateRaw), amount } },
  });

  revalidatePath("/");
  revalidatePath("/movies");
  redirect(`/movies/edit/${movieId}`);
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
