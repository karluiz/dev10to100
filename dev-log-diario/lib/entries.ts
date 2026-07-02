import { Collection } from "mongodb";
import { getDb } from "@/lib/db";

export type Entry = {
  date: string; // "YYYY-MM-DD", clave lógica (índice único)
  content: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
};

async function entriesCol(): Promise<Collection<Entry>> {
  const db = await getDb();
  return db.collection<Entry>("entries");
}

/** Formatea una fecha como "YYYY-MM-DD" en hora local del servidor. */
export function toDateString(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** Fecha de hoy en hora local (app local: servidor = máquina del usuario). */
export function todayDate(): string {
  return toDateString(new Date());
}

/**
 * Normaliza tags de input libre: separa por comas/espacios, quita "#",
 * pasa a minúsculas, elimina vacíos y duplicados.
 */
export function normalizeTags(raw: string): string[] {
  return [
    ...new Set(
      raw
        .split(/[,\s]+/)
        .map((t) => t.replace(/^#+/, "").trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
}

/**
 * Upsert de la entrada de un día: crear si no existe, reemplazar
 * content/tags si existe. El índice único en `date` + upsert elimina
 * duplicados por doble submit.
 */
export async function saveEntryForDate(
  date: string,
  content: string,
  tags: string[],
): Promise<void> {
  const col = await entriesCol();
  const now = new Date();
  await col.updateOne(
    { date },
    {
      $set: { content, tags, updatedAt: now },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  );
}

/** Lista entradas en orden cronológico inverso, opcionalmente filtradas por tag. */
export async function getEntries(filter?: { tag?: string }): Promise<Entry[]> {
  const col = await entriesCol();
  const query = filter?.tag ? { tags: filter.tag } : {};
  return col
    .find(query, { projection: { _id: 0 } })
    .sort({ date: -1 })
    .toArray();
}

/** Entrada de hoy, o null si aún no se escribió. */
export async function getTodayEntry(): Promise<Entry | null> {
  const col = await entriesCol();
  return col.findOne({ date: todayDate() }, { projection: { _id: 0 } });
}
