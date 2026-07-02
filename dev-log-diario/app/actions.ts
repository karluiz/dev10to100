"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { normalizeTags, saveEntryForDate, todayDate } from "@/lib/entries";

export type SaveState = { ok: boolean; error?: string };

const schema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Escribe algo antes de guardar.")
    .max(10_000, "Máximo 10.000 caracteres."),
  tags: z.string().optional().default(""),
});

/**
 * Guarda (upsert) la entrada de hoy. Nunca lanza hacia el cliente:
 * siempre devuelve un SaveState tipado.
 */
export async function saveEntry(
  _prev: SaveState,
  formData: FormData,
): Promise<SaveState> {
  const parsed = schema.safeParse({
    content: formData.get("content"),
    tags: formData.get("tags") ?? "",
  });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  try {
    await saveEntryForDate(
      todayDate(),
      parsed.data.content,
      normalizeTags(parsed.data.tags),
    );
  } catch {
    // ponytail: todo error de escritura se reporta como Mongo caído;
    // distinguir causas cuando exista más de una operación de escritura.
    return {
      ok: false,
      error:
        "No se pudo conectar a MongoDB. ¿Está corriendo mongod en localhost:27017?",
    };
  }

  revalidatePath("/");
  return { ok: true };
}
