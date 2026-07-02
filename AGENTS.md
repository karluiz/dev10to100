# AGENTS.md

## Propósito de este archivo

Este archivo define cómo se comporta el agente de IA (Copilot CLI) en este repositorio.
Es un ejemplo de AGENTS.md — parte del contenido del Módulo 3 del workshop.

---

## Stack tecnológico

- **Runtime:** Node.js 20, TypeScript 5.3 (`strict: true`, `noImplicitAny: true`)
- **Framework:** Express 4.18
- **Tests:** Jest 29 + ts-jest + Supertest
- **Linter:** ESLint con extensión TypeScript (`eslint src/ --ext .ts`)
- **Build:** `tsc` → `dist/` (target ES2020, commonjs)
- **No hay base de datos** — los datos son in-memory en `src/api/users.ts` y `src/api/auth.ts`

## Comandos de referencia rápida

```bash
npm install                                    # Instalar dependencias
npm run build                                  # Compilar TypeScript → dist/
npm run dev                                    # Servidor con ts-node (desarrollo)
npm start                                      # Ejecutar dist/server.js (producción)
npm test                                       # Todos los tests (Jest)
npm run test:coverage                          # Tests con cobertura
npm run test:watch                             # Modo watch
npx jest __tests__/utils.test.ts              # Un archivo de tests
npx jest --testNamePattern="validateEmail"    # Un test por nombre
npm run lint                                   # ESLint sobre src/**/*.ts
```

## Estilo de código

- TypeScript estricto — `strict: true`, cero `any`
- Naming: `camelCase` para funciones/variables, `PascalCase` para clases/interfaces
- JSDoc obligatorio en todas las funciones públicas de `src/`
- Sin `console.log` en producción — usar un logger si se agrega uno
- Tests de rutas: usar Supertest contra el `app` exportado desde `src/server.ts`
- Tests unitarios: importar funciones directamente desde `src/utils.ts`, etc.

## Convenciones Git

### Conventional Commits — formato completo

```
<tipo>(<scope>): <descripción en imperativo, minúsculas, sin punto final>

[cuerpo opcional: explica el qué y el por qué]

[BREAKING CHANGE: descripción del cambio incompatible]
```

Para breaking changes también se puede usar `!` en el tipo: `feat(auth)!: ...`

### Tipos de commit

| Tipo       | Cuándo usarlo |
|------------|---------------|
| `feat`     | Nueva funcionalidad visible para el usuario |
| `fix`      | Corrección de bug |
| `refactor` | Refactorización sin cambio de comportamiento externo |
| `test`     | Agregar o corregir tests (sin cambio de producción) |
| `docs`     | Solo documentación |
| `chore`    | Tareas de mantenimiento (deps, scripts, config menor) |
| `build`    | Cambios al sistema de build (tsconfig, jest.config) |
| `ci`       | Cambios a pipelines CI/CD |
| `perf`     | Mejora de rendimiento sin cambio de comportamiento |
| `style`    | Formato puro (espacios, comas) sin cambio de lógica |

### Scopes del proyecto

`users` · `auth` · `utils` · `server` · `legacy` · `tests` · `docs` · `config`

### Ejemplos reales

```
feat(users): add pagination to GET /users
fix(auth): check token expiry in /auth/me
refactor(utils): simplify getPage index handling
test(users): add empty array edge case
docs(readme): update local setup instructions
chore(deps): upgrade express to 4.19.0
build(config): enable strict null checks in tsconfig
ci(github): add lint step to PR workflow
feat(auth)!: require Authorization header on all routes

BREAKING CHANGE: todas las rutas ahora requieren header Authorization
```

## Workflow de PR

### Branches

- Formato: `<prefijo>/<scope>-<descripción-corta>`
- Prefijos: `feature/`, `fix/`, `refactor/`, `chore/`, `docs/`
- Ejemplos: `feature/users-pagination`, `fix/auth-token-expiry`, `docs/readme-setup`
- **Nunca hacer push directo a `main`**

### Antes de abrir un PR

1. `npm test` — todos los tests deben pasar
2. `npm run lint` — sin errores de ESLint
3. `npm run build` — compilación TypeScript limpia

### Descripción del PR

El título del PR debe seguir el formato Conventional Commit (ej: `feat(users): add pagination`).
La descripción debe incluir: qué cambia, por qué, y cómo probarlo.

## Tests

- Cada función pública nueva en `src/` debe tener test unitario en `__tests__/`
- Usar patrón `describe/it` con Jest
- Tests de integración HTTP: usar Supertest contra el `app` exportado
- Ejecutar `npm test` antes de hacer commit
- Los `it.todo` y tests comentados son intencionales — parte del workshop

## Restricciones

- **No modificar `src/legacy/`** — ese código es parte de un ejercicio del Módulo 6
- No commitear archivos `.env` ni secrets de ningún tipo
- No ejecutar comandos destructivos (`DROP TABLE`, `rm -rf`, etc.) sin confirmación explícita del usuario
- No "limpiar" bugs intencionales del proyecto — son material didáctico del workshop
