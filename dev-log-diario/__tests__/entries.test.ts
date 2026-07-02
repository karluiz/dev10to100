process.env.MONGODB_URI = "mongodb://localhost:27017/devlog_test";

import { closeDb, getDb } from "@/lib/db";
import { getEntries, normalizeTags, saveEntryForDate } from "@/lib/entries";

beforeEach(async () => {
  const db = await getDb();
  await db.collection("entries").deleteMany({});
});

afterAll(async () => {
  await closeDb();
});

describe("normalizeTags", () => {
  it("quita #, pasa a minúsculas, separa por coma/espacio y deduplica", () => {
    expect(normalizeTags("#Bug, aprendizaje BUG, ##wip")).toEqual(["bug", "aprendizaje", "wip"]);
  });

  it("string vacío devuelve []", () => {
    expect(normalizeTags("")).toEqual([]);
  });
});

describe("saveEntryForDate", () => {
  it("doble guardado del mismo día no duplica y preserva createdAt", async () => {
    await saveEntryForDate("2026-07-02", "v1", ["bug"]);
    const [first] = await getEntries();

    await saveEntryForDate("2026-07-02", "v2", ["mongo"]);
    const all = await getEntries();

    expect(all).toHaveLength(1);
    expect(all[0].content).toBe("v2");
    expect(all[0].tags).toEqual(["mongo"]);
    expect(all[0].createdAt).toEqual(first.createdAt);
    expect(all[0].updatedAt.getTime()).toBeGreaterThanOrEqual(first.updatedAt.getTime());
  });
});

describe("getEntries", () => {
  it("ordena descendente por fecha y filtra por tag", async () => {
    await saveEntryForDate("2026-07-01", "a", ["bug"]);
    await saveEntryForDate("2026-07-02", "b", ["mongo"]);

    expect((await getEntries()).map((e) => e.date)).toEqual(["2026-07-02", "2026-07-01"]);
    expect((await getEntries({ tag: "bug" })).map((e) => e.date)).toEqual(["2026-07-01"]);
  });
});

describe("getDb", () => {
  it("se recupera cuando Mongo vuelve a estar disponible", async () => {
    await closeDb();
    process.env.MONGODB_URI = "mongodb://localhost:27099/devlog_test"; // puerto cerrado
    await expect(getDb()).rejects.toThrow();
    process.env.MONGODB_URI = "mongodb://localhost:27017/devlog_test";
    await expect(getDb()).resolves.toBeDefined();
  });
});
