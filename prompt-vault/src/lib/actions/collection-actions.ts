"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { CollectionModel } from "@/lib/models/collection";
import { createCollectionSchema } from "@/lib/validators/prompt-schema";
import type { PromptCollection } from "@/types/prompt";

function serialize<T>(doc: unknown): T {
  return JSON.parse(JSON.stringify(doc)) as T;
}

export async function createCollection(
  formData: FormData
): Promise<{ success: boolean; error?: string; id?: string }> {
  try {
    await connectDB();
    const raw = Object.fromEntries(formData.entries());
    const parsed = createCollectionSchema.safeParse(raw);
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors.map((e) => e.message).join(", ") };
    }
    const collection = await CollectionModel.create(parsed.data);
    revalidatePath("/");
    return { success: true, id: collection._id.toString() };
  } catch {
    return { success: false, error: "Failed to create collection" };
  }
}

export async function listCollections(): Promise<PromptCollection[]> {
  await connectDB();
  const collections = await CollectionModel.find().sort({ name: 1 }).lean();
  return serialize<PromptCollection[]>(collections);
}

export async function getCollection(id: string): Promise<PromptCollection | null> {
  await connectDB();
  const collection = await CollectionModel.findById(id).lean();
  if (!collection) return null;
  return serialize<PromptCollection>(collection);
}

export async function addToCollection(collectionId: string, promptId: string): Promise<{ success: boolean }> {
  try {
    await connectDB();
    await CollectionModel.findByIdAndUpdate(collectionId, {
      $addToSet: { promptIds: promptId },
    });
    revalidatePath("/");
    return { success: true };
  } catch {
    return { success: false };
  }
}

export async function removeFromCollection(collectionId: string, promptId: string): Promise<{ success: boolean }> {
  try {
    await connectDB();
    await CollectionModel.findByIdAndUpdate(collectionId, {
      $pull: { promptIds: promptId },
    });
    revalidatePath("/");
    return { success: true };
  } catch {
    return { success: false };
  }
}
