# Spec: Dev Log Diario

**Fecha:** 2026-07-02
**Estado:** Aprobado en brainstorming (dirección UI y modelo de datos confirmados por el usuario; detalles técnicos derivados de esas decisiones)
**Ubicación del código:** `dev-log-diario/` (app Next.js standalone dentro del monorepo del workshop)

## Qué es

App local de un solo usuario para registrar qué hiciste cada día como developer: una entrada de texto markdown por día, con tags opcionales, persistida en MongoDB local. Objetivo didáctico del workshop: practicar Next.js 15 Server Actions + MongoDB + shadcn/ui.

## Decisión de UI

Se exploraron 3 direcciones (mockups en el artifact "Dev Log Diario — 3 diseños de UI"):

- **A · Timeline** — feed cronológico con compose box arriba
- **B · Calendario heatmap** — vista mensual estilo GitHub contributions
- **C · Split pane** — sidebar de días + editor markdown con autosave

**Elegida: A → C evolutivo.** El MVP es el Timeline (ciclo completo Server Action → Mongo → UI con el mínimo esfuerzo); cuando el feed se quede corto se evoluciona al Split pane. El heatmap de B queda como widget opcional futuro, no como vista completa.

## Alcance MVP (fase 1)

Una sola página `/` (Server Component):

1. **Compose box** arriba: `Textarea` para markdown + input de tags + botón "Guardar entrada".
2. **Feed** debajo: entradas agrupadas por fecha ("Hoy", "Ayer", fecha completa), orden cronológico inverso, tags como `Badge`.
3. **Filtro por tag**: click en un badge navega a `/?tag=X` y el feed se filtra server-side.
4. Guardar dos veces el mismo día **edita** la entrada de hoy (upsert), no crea duplicado. El compose box precarga el contenido de hoy si ya existe.

Sin auth, sin búsqueda de texto, sin dark mode toggle, sin paginación (hasta que duela).

## Stack

- Next.js 15, App Router, TypeScript `strict: true` (consistente con el resto del repo)
- React 19 (la que trae Next 15)
- shadcn/ui: `Card`, `Textarea`, `Button`, `Badge`, `Input`, `Separator`
- MongoDB local vía driver oficial `mongodb` — **sin Mongoose**; la validación de forma la hace Zod en el server action
- Zod para validar input del formulario

## Modelo de datos

Colección `entries` en base `devlog` (`mongodb://localhost:27017/devlog`, configurable vía `MONGODB_URI`):

```ts
{
  date: string;      // "YYYY-MM-DD", clave lógica, índice único
  content: string;   // markdown, 1..10_000 chars
  tags: string[];    // normalizados: lowercase, sin "#", únicos
  createdAt: Date;
  updatedAt: Date;
}
```

- Índice único en `date` (creado idempotentemente al conectar). El upsert + índice único elimina la carrera del doble submit.
- La fecha se calcula server-side con la zona horaria local del servidor (app local: servidor = máquina del usuario).

## Arquitectura

```
dev-log-diario/
  app/
    page.tsx            # Server Component: lee entradas, renderiza compose + feed
    actions.ts          # "use server": saveEntry
    globals.css
    layout.tsx
  components/
    compose-box.tsx     # Client Component (form + useActionState)
    entry-card.tsx      # Server Component
    ui/                 # shadcn generados
  lib/
    db.ts               # conexión singleton a Mongo + ensureIndexes
    entries.ts          # getEntries({ tag? }), getTodayEntry()
  .env.local            # MONGODB_URI (no se commitea)
```

### Flujo de datos

- **Lectura:** `page.tsx` llama directo a `lib/entries.ts` (no necesita server action para leer).
- **Escritura:** `compose-box.tsx` envía el form a `saveEntry` (server action) con `useActionState`.

### Server Action

```ts
saveEntry(prevState, formData) →
  1. Valida con Zod (content requerido, tags opcionales)
  2. Upsert por date de hoy (setOnInsert createdAt, set content/tags/updatedAt)
  3. revalidatePath("/")
  4. Devuelve { ok: true } | { ok: false, error: string }
```

## Manejo de errores

- El action **nunca lanza** hacia el cliente: siempre devuelve `{ ok, error? }` tipado; el compose box muestra el error inline.
- Validación Zod fallida → mensaje específico del campo.
- Mongo inaccesible → `"No se pudo conectar a MongoDB. ¿Está corriendo mongod en localhost:27017?"` tanto en el action como en la página (error boundary simple en `page.tsx` vía `error.tsx`).

## Testing

Un test de integración contra Mongo local (el check mínimo que falla si la lógica central se rompe):

- `saveEntry` dos veces el mismo día → 1 solo documento, `content` actualizado, `createdAt` intacto.
- Tags se normalizan (`"#Bug "` → `"bug"`).

Se ejecuta con la misma tooling del repo (Jest). Requiere `mongod` corriendo; se documenta en el README de la app.

## Evolución (documentada, NO se construye ahora)

- **Fase 2 (diseño C):** ruta `/[date]` con editor y autosave (server action + debounce), sidebar con lista de días y preview, búsqueda `Command` ⌘K.
- **Fase 3 (widget de B):** mini-heatmap de 90 días sobre el feed, con agregación por mes en Mongo.

Disparador para fase 2: cuando encontrar una entrada vieja requiera scroll molesto o se quiera escribir/editar entradas de días pasados.

## Fuera de alcance

- Auth / multiusuario
- Deploy (solo `next dev` local)
- Editor WYSIWYG (textarea plano con markdown; el render markdown en el feed puede ser texto plano en el primer corte)
- Exportación, adjuntos, imágenes
