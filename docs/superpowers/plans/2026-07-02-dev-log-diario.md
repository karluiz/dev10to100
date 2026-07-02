# Dev Log Diario — Implementation Plan (MVP fase 1)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** App Next.js 15 local en `dev-log-diario/` para registrar una entrada markdown por día con tags, persistida en MongoDB local, según `docs/superpowers/specs/2026-07-02-dev-log-diario-design.md`.

**Architecture:** App Router con una sola página `/` (Server Component) que lee de Mongo directamente; la escritura pasa por un único Server Action `saveEntry` que valida con Zod y hace upsert por fecha (índice único en `date`). UI con shadcn/ui.

**Tech Stack:** Next.js 15 (App Router, React 19, Server Actions), MongoDB local con driver oficial `mongodb`, Zod, shadcn/ui, Tailwind, Jest (via `next/jest`).

## Global Constraints

- TypeScript `strict: true`, cero `any` (convención del repo padre).
- Sin `console.log` en código de producción.
- Commits en Conventional Commits, scope `devlog` (ej: `feat(devlog): ...`). Nunca push directo a `main`; trabajar en branch `feature/devlog-mvp`.
- La app vive en `dev-log-diario/` con su **propio** `package.json` — no tocar el `package.json` del repo padre.
- Conexión Mongo: `process.env.MONGODB_URI ?? "mongodb://localhost:27017/devlog"`. Los tests usan la base `devlog_test`. La variable se lee **dentro** de `getDb()` (lazy), nunca a nivel de módulo — los tests la setean antes de llamar, y los `import` se izan.
- El Server Action nunca lanza hacia el cliente: siempre devuelve `{ ok: boolean; error?: string }`.
- Mensaje de Mongo caído, copiar textual: `"No se pudo conectar a MongoDB. ¿Está corriendo mongod en localhost:27017?"`.
- Los tests de integración requieren `mongod` corriendo en localhost:27017. Verificar antes de correr tests: `mongosh --eval "db.runCommand({ping:1})" --quiet` debe imprimir `{ ok: 1 }`.
- Fuera de alcance (NO construir): auth, búsqueda de texto, paginación, dark-mode toggle, render markdown enriquecido, rutas `/[date]`, heatmap.

---

### Task 1: Scaffold de la app (Next 15 + shadcn + deps + Jest)

**Files:**
- Create: `dev-log-diario/` completo vía `create-next-app` (package.json, app/, tsconfig.json, etc.)
- Create: `dev-log-diario/jest.config.mjs`
- Create: `dev-log-diario/.env.local`
- Create: `dev-log-diario/components/ui/*` (generados por shadcn)

**Interfaces:**
- Consumes: nada (primera tarea)
- Produces: proyecto compilable con alias `@/*` → raíz de la app; componentes shadcn `Button`, `Card`, `Badge`, `Input`, `Textarea`, `Separator` en `components/ui/`; script `npm test` funcionando.

- [ ] **Step 1: Crear branch de trabajo**

```bash
cd /Users/carlosgallardoarenas/Sources/bcpworkshop10to100/dev10to100
git checkout -b feature/devlog-mvp
```

- [ ] **Step 2: Scaffold Next.js 15**

El directorio `dev-log-diario/` existe y está vacío. Ejecutar dentro:

```bash
cd dev-log-diario
npx create-next-app@15 . --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --turbopack --yes
```

Verificar en `package.json` que `next` es `15.x`. (`create-next-app` no hace `git init` porque ya estamos dentro de un repo.)

- [ ] **Step 3: Verificar que compila**

```bash
npm run build
```

Expected: build exitoso sin errores de tipos.

- [ ] **Step 4: Inicializar shadcn y agregar componentes**

```bash
npx shadcn@latest init -d
npx shadcn@latest add button card badge input textarea separator
```

Expected: aparecen `components/ui/button.tsx`, `card.tsx`, `badge.tsx`, `input.tsx`, `textarea.tsx`, `separator.tsx`.

- [ ] **Step 5: Instalar deps de runtime y test**

```bash
npm i mongodb zod
npm i -D jest @types/jest
```

- [ ] **Step 6: Configurar Jest**

Crear `dev-log-diario/jest.config.mjs`:

```js
import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

export default createJestConfig({
  testEnvironment: "node",
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/$1" },
});
```

Agregar el script en `dev-log-diario/package.json` (sección `scripts`):

```json
"test": "jest"
```

- [ ] **Step 7: Verificar que Jest corre**

```bash
npx jest --passWithNoTests
```

Expected: `No tests found, exiting with code 0`.

- [ ] **Step 8: Crear .env.local**

Crear `dev-log-diario/.env.local` (ya está gitignoreado por el scaffold):

```
MONGODB_URI=mongodb://localhost:27017/devlog
```

- [ ] **Step 9: Commit**

```bash
git add dev-log-diario
git commit -m "feat(devlog): scaffold next 15 con shadcn, mongodb, zod y jest"
```

Verificar antes con `git status` que `.env.local` y `node_modules/` NO aparecen en lo staged.

---

### Task 2: Capa de datos — `lib/db.ts` y `lib/entries.ts` (TDD)

**Files:**
- Create: `dev-log-diario/lib/db.ts`
- Create: `dev-log-diario/lib/entries.ts`
- Test: `dev-log-diario/__tests__/entries.test.ts`

**Interfaces:**
- Consumes: nada de tareas anteriores (solo deps de Task 1).
- Produces:
  - `getDb(): Promise<Db>` y `closeDb(): Promise<void>` desde `@/lib/db`
  - Desde `@/lib/entries`:
    - `type Entry = { date: string; content: string; tags: string[]; createdAt: Date; updatedAt: Date }`
    - `toDateString(d: Date): string` — `"YYYY-MM-DD"` en hora local
    - `todayDate(): string`
    - `normalizeTags(raw: string): string[]`
    - `saveEntryForDate(date: string, content: string, tags: string[]): Promise<void>`
    - `getEntries(filter?: { tag?: string }): Promise<Entry[]>`
    - `getTodayEntry(): Promise<Entry | null>`

- [ ] **Step 1: Verificar que mongod está corriendo**

```bash
mongosh --eval "db.runCommand({ping:1})" --quiet
```

Expected: `{ ok: 1 }`. Si falla, detenerse y avisar al usuario.

- [ ] **Step 2: Escribir los tests que fallan**

Crear `dev-log-diario/__tests__/entries.test.ts`:

```ts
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
    expect(normalizeTags("#Bug, aprendizaje BUG")).toEqual(["bug", "aprendizaje"]);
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
```

- [ ] **Step 3: Correr tests y verificar que fallan**

```bash
npm test
```

Expected: FAIL — `Cannot find module '@/lib/db'`.

- [ ] **Step 4: Implementar `lib/db.ts`**

```ts
import { Db, MongoClient } from "mongodb";

/**
 * Cache en globalThis para sobrevivir el hot-reload de Next en dev
 * sin abrir una conexión nueva por cada recarga de módulo.
 */
const globalForMongo = globalThis as unknown as {
  _mongoClient?: MongoClient;
  _mongoDb?: Db;
};

/**
 * Devuelve la base de datos, conectando la primera vez y asegurando
 * el índice único en `date`. Lee MONGODB_URI de forma lazy (los tests
 * la setean antes de la primera llamada).
 */
export async function getDb(): Promise<Db> {
  if (globalForMongo._mongoDb) return globalForMongo._mongoDb;

  const uri = process.env.MONGODB_URI ?? "mongodb://localhost:27017/devlog";
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 2000 });
  await client.connect();

  const db = client.db();
  await db.collection("entries").createIndex({ date: 1 }, { unique: true });

  globalForMongo._mongoClient = client;
  globalForMongo._mongoDb = db;
  return db;
}

/** Cierra la conexión (solo lo usan los tests). */
export async function closeDb(): Promise<void> {
  await globalForMongo._mongoClient?.close();
  globalForMongo._mongoClient = undefined;
  globalForMongo._mongoDb = undefined;
}
```

- [ ] **Step 5: Implementar `lib/entries.ts`**

```ts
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
        .map((t) => t.replace(/^#/, "").trim().toLowerCase())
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
```

- [ ] **Step 6: Correr tests y verificar que pasan**

```bash
npm test
```

Expected: PASS — 5 tests verdes.

- [ ] **Step 7: Lint y commit**

```bash
npm run lint
git add lib __tests__
git commit -m "feat(devlog): capa de datos con upsert por fecha e índice único"
```

---

### Task 3: Server Action `saveEntry` (TDD)

**Files:**
- Create: `dev-log-diario/app/actions.ts`
- Test: `dev-log-diario/__tests__/actions.test.ts`

**Interfaces:**
- Consumes: `saveEntryForDate`, `normalizeTags`, `todayDate`, `getTodayEntry` de `@/lib/entries` (Task 2).
- Produces (para Task 4):
  - `type SaveState = { ok: boolean; error?: string }` desde `@/app/actions`
  - `saveEntry(prevState: SaveState, formData: FormData): Promise<SaveState>` — server action compatible con `useActionState`. Campos del form: `content` (string, requerido) y `tags` (string libre, opcional).

- [ ] **Step 1: Escribir los tests que fallan**

Crear `dev-log-diario/__tests__/actions.test.ts`:

```ts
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
});
```

- [ ] **Step 2: Correr tests y verificar que fallan**

```bash
npm test -- actions
```

Expected: FAIL — `Cannot find module '@/app/actions'`.

- [ ] **Step 3: Implementar `app/actions.ts`**

```ts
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
    tags: formData.get("tags"),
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
```

- [ ] **Step 4: Correr todos los tests y verificar que pasan**

```bash
npm test
```

Expected: PASS — 8 tests verdes (5 de Task 2 + 3 nuevos).

- [ ] **Step 5: Lint y commit**

```bash
npm run lint
git add app/actions.ts __tests__/actions.test.ts
git commit -m "feat(devlog): server action saveEntry con validación zod y errores tipados"
```

---

### Task 4: UI — página, compose box, entry card y error boundary

**Files:**
- Create: `dev-log-diario/components/compose-box.tsx`
- Create: `dev-log-diario/components/entry-card.tsx`
- Create: `dev-log-diario/app/error.tsx`
- Modify: `dev-log-diario/app/page.tsx` (reemplazar contenido del scaffold)
- Modify: `dev-log-diario/app/layout.tsx` (solo metadata)

**Interfaces:**
- Consumes: `saveEntry`/`SaveState` de `@/app/actions` (Task 3); `Entry`, `getEntries`, `getTodayEntry`, `todayDate`, `toDateString` de `@/lib/entries` (Task 2); componentes shadcn de `@/components/ui/*` (Task 1).
- Produces: página `/` funcional (feed + compose + filtro `?tag=`).

- [ ] **Step 1: Crear `components/compose-box.tsx` (Client Component)**

```tsx
"use client";

import { useActionState } from "react";
import { saveEntry, type SaveState } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const initialState: SaveState = { ok: true };

/**
 * Formulario de la entrada de hoy. Si hoy ya tiene entrada, viene
 * precargada y guardar la edita (upsert server-side).
 */
export function ComposeBox({
  initialContent,
  initialTags,
}: {
  initialContent: string;
  initialTags: string;
}) {
  const [state, formAction, pending] = useActionState(saveEntry, initialState);

  return (
    <Card>
      <CardContent className="pt-6">
        <form action={formAction} className="flex flex-col gap-3">
          <Textarea
            name="content"
            rows={4}
            placeholder="¿Qué hiciste hoy? Markdown soportado…"
            defaultValue={initialContent}
          />
          <div className="flex items-center gap-3">
            <Input
              name="tags"
              placeholder="tags: bug, aprendizaje…"
              defaultValue={initialTags}
              className="max-w-xs"
            />
            <Button type="submit" disabled={pending} className="ml-auto">
              {pending ? "Guardando…" : "Guardar entrada"}
            </Button>
          </div>
          {!state.ok && state.error ? (
            <p className="text-sm text-destructive">{state.error}</p>
          ) : null}
        </form>
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 2: Crear `components/entry-card.tsx` (Server Component)**

```tsx
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Entry } from "@/lib/entries";

/** Tarjeta de una entrada: tags clicables (filtran el feed) + contenido. */
export function EntryCard({ entry }: { entry: Entry }) {
  return (
    <Card>
      <CardContent className="flex flex-col gap-2 pt-6">
        {entry.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {entry.tags.map((tag) => (
              <Link key={tag} href={`/?tag=${encodeURIComponent(tag)}`}>
                <Badge variant="secondary">#{tag}</Badge>
              </Link>
            ))}
          </div>
        ) : null}
        <p className="whitespace-pre-wrap text-sm leading-relaxed">
          {entry.content}
        </p>
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 3: Reemplazar `app/page.tsx`**

```tsx
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ComposeBox } from "@/components/compose-box";
import { EntryCard } from "@/components/entry-card";
import { getEntries, getTodayEntry, toDateString, todayDate } from "@/lib/entries";

export const dynamic = "force-dynamic";

/** "Hoy — miércoles 2 de julio" / "Ayer — …" / fecha formateada. */
function dayLabel(date: string): string {
  const formatted = new Date(`${date}T12:00:00`).toLocaleDateString("es", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  if (date === todayDate()) return `Hoy — ${formatted}`;

  const y = new Date();
  y.setDate(y.getDate() - 1);
  if (date === toDateString(y)) return `Ayer — ${formatted}`;

  return formatted;
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag } = await searchParams;
  const [entries, today] = await Promise.all([
    getEntries(tag ? { tag } : undefined),
    getTodayEntry(),
  ]);

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-5 px-4 py-8">
      <header className="flex items-center justify-between">
        <h1 className="font-semibold">▍devlog</h1>
        {tag ? (
          <Link href="/">
            <Badge>#{tag} ✕</Badge>
          </Link>
        ) : null}
      </header>

      <ComposeBox
        initialContent={today?.content ?? ""}
        initialTags={(today?.tags ?? []).join(", ")}
      />

      {entries.map((entry) => (
        <section key={entry.date} className="flex flex-col gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {dayLabel(entry.date)}
          </h2>
          <EntryCard entry={entry} />
        </section>
      ))}

      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {tag ? `No hay entradas con #${tag}.` : "No hay entradas todavía."}
        </p>
      ) : null}
    </main>
  );
}
```

- [ ] **Step 4: Crear `app/error.tsx`**

```tsx
"use client";

/** Error boundary de la página: el fallo típico es Mongo apagado. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-4 py-16 text-center">
      <h1 className="font-semibold">No se pudo conectar a MongoDB</h1>
      <p className="text-sm text-muted-foreground">
        ¿Está corriendo mongod en localhost:27017?
      </p>
      <button className="text-sm underline" onClick={reset}>
        Reintentar
      </button>
    </main>
  );
}
```

- [ ] **Step 5: Ajustar metadata en `app/layout.tsx`**

Reemplazar solo el objeto `metadata` existente:

```ts
export const metadata: Metadata = {
  title: "devlog",
  description: "Dev log diario — una entrada por día",
};
```

- [ ] **Step 6: Verificación manual end-to-end**

Con `mongod` corriendo:

```bash
npm run dev
```

Verificar en http://localhost:3000 (curl o browser):

1. Página carga con "No hay entradas todavía."
2. Guardar una entrada con tags `#Bug, mongo` → aparece bajo "Hoy — …" con badges `#bug` `#mongo`.
3. Guardar de nuevo con otro texto → la entrada de hoy se reemplaza (no hay dos cards de hoy) y el textarea la precarga al recargar.
4. Click en badge `#bug` → URL `/?tag=bug`, feed filtrado, badge de filtro con ✕ en el header; click en ✕ vuelve al feed completo.
5. Submit con textarea vacío → error inline "Escribe algo antes de guardar."
6. Detener mongod, recargar la página → pantalla de error "No se pudo conectar a MongoDB…". Reiniciar mongod después.

- [ ] **Step 7: Lint, build, tests y commit**

```bash
npm run lint
npm run build
npm test
git add app components
git commit -m "feat(devlog): ui timeline con compose box, filtro por tag y error boundary"
```

---

### Task 5: README y verificación final

**Files:**
- Create: `dev-log-diario/README.md` (reemplazar el generado por create-next-app)

**Interfaces:**
- Consumes: todo lo anterior.
- Produces: app documentada y verificada, lista para review/merge.

- [ ] **Step 1: Escribir `README.md`**

Reemplazar el README generado por create-next-app con:

```markdown
# devlog — Dev Log Diario

Una entrada markdown por día, con tags, guardada en MongoDB local.
Stack: Next.js 15 (Server Actions) · MongoDB · shadcn/ui.

Spec: `../docs/superpowers/specs/2026-07-02-dev-log-diario-design.md`

## Requisitos

- Node 20+
- MongoDB corriendo en local: `mongod` (o `brew services start mongodb-community`)

## Correr

```bash
npm install
npm run dev        # http://localhost:3000
```

La URI de Mongo se configura en `.env.local` (default si no existe la var):

```
MONGODB_URI=mongodb://localhost:27017/devlog
```

## Tests

Integración contra Mongo local (usa la base `devlog_test`, la limpia en cada test):

```bash
npm test
```

Requiere `mongod` corriendo; si no, los tests fallan por timeout de conexión.

## Comportamiento clave

- **Una entrada por día**: guardar dos veces el mismo día edita la entrada
  (upsert con índice único en `date`), nunca duplica.
- **Tags**: se normalizan (minúsculas, sin `#`, sin duplicados). Click en un
  tag filtra el feed (`/?tag=bug`).
- Sin auth — app local de un solo usuario.
```

- [ ] **Step 2: Verificación final completa**

```bash
npm run lint && npm run build && npm test
```

Expected: los tres pasos verdes.

- [ ] **Step 3: Commit**

```bash
git add README.md
git commit -m "docs(devlog): readme con setup, tests y comportamiento clave"
```

- [ ] **Step 4: Cierre de branch**

No hacer merge automático: al terminar, usar la skill superpowers:finishing-a-development-branch para decidir merge/PR con el usuario.
