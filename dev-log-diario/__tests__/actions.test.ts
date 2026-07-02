process.env.MONGODB_URI = "mongodb://localhost:27017/devlog_test";

jest.mock("next/cache", () => ({ revalidatePath: jest.fn() }));

import { saveEntry } from "@/app/actions";
import { closeDb, getDb } from "@/lib/db";
import { getTodayEntry } from "@/lib/entries";

function form(fields: Record<string, string>): FormData {
  const f = new FormData();
  for (const [k, v] of Object.entries(fields)) f.set(k, v);
  return f;
}

beforeEach(async () => {
  const db = await getDb();
  await db.collection("entries").deleteMany({});
});

afterAll(async () => {
  await closeDb();
});

describe("saveEntry", () => {
  it("rechaza contenido vacío con error legible", async () => {
    const res = await saveEntry({ ok: true }, form({ content: "   ", tags: "" }));
    expect(res.ok).toBe(false);
    expect(res.error).toBe("Escribe algo antes de guardar.");
  });

  it("guarda la entrada de hoy con tags normalizados", async () => {
    const res = await saveEntry(
      { ok: true },
      form({ content: "migré usuarios a server actions", tags: "#Migración, mongo" }),
    );
    expect(res).toEqual({ ok: true });

    const today = await getTodayEntry();
    expect(today?.content).toBe("migré usuarios a server actions");
    expect(today?.tags).toEqual(["migración", "mongo"]);
  });

  it("editar el mismo día reemplaza en vez de duplicar", async () => {
    await saveEntry({ ok: true }, form({ content: "v1", tags: "" }));
    await saveEntry({ ok: true }, form({ content: "v2", tags: "" }));

    const db = await getDb();
    expect(await db.collection("entries").countDocuments()).toBe(1);
    expect((await getTodayEntry())?.content).toBe("v2");
  });

  it("tolera formulario sin campo tags", async () => {
    const res = await saveEntry({ ok: true }, form({ content: "sin tags" }));
    expect(res).toEqual({ ok: true });
    expect((await getTodayEntry())?.tags).toEqual([]);
  });
});
