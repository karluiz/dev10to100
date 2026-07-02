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
