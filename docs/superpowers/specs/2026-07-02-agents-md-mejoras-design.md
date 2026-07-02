# Spec: Mejoras al AGENTS.md

**Fecha:** 2026-07-02  
**Alcance:** Reescritura estructurada del AGENTS.md para el proyecto dev10to100 (Node.js/TypeScript/Express/Jest)

---

## Problema

El AGENTS.md actual es genérico y minimalista. Le faltan:
- Contexto específico del stack tecnológico usado (TypeScript 5.3, Express 4, Jest 29)
- Conventional Commits estándar completo con scopes definidos para el proyecto
- Comandos de referencia rápida con ejemplos ejecutables
- Workflow de PR detallado (naming de branches, reglas de merge)
- Hints de tsconfig y ESLint relevantes para el agente

## Decisiones de diseño

### 1. Estructura de secciones (orden de prioridad para el agente)
1. Propósito
2. Stack tecnológico
3. Comandos de referencia rápida
4. Estilo de código (TS strict, naming, JSDoc)
5. Convenciones Git (Conventional Commits + scopes + ejemplos)
6. Workflow de PR
7. Tests
8. Restricciones del workshop

### 2. Conventional Commits — estándar completo

**Tipos:** `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `build`, `ci`, `perf`, `style`

**Scopes del proyecto:** `users`, `auth`, `utils`, `legacy`, `tests`, `server`, `docs`, `config`

**Formato:**
```
<tipo>(<scope>): <descripción imperativo minúsculas>

[cuerpo opcional]

[BREAKING CHANGE: descripción] o feat(scope)!: para breaking
```

**Ejemplos reales del proyecto:**
- `feat(users): add pagination to GET /users`
- `fix(auth): check token expiry in /auth/me`
- `refactor(utils): simplify getPage index handling`
- `test(users): add empty array edge case`
- `feat(auth)!: require Authorization header on all routes`

### 3. Workflow de PR

- Branch naming: `<prefijo>/<scope>-<descripción>` → `feature/users-pagination`
- Título del PR = mensaje de commit Conventional Commit
- Descripción requerida: qué cambia, por qué, cómo probarlo
- Prerequisitos: `npm test` y `npm run lint` en verde

## Archivos afectados

- `AGENTS.md` — reescritura completa (Opción A)

## Restricciones preservadas

- `src/legacy/` intacto (Módulo 6)
- No commitear `.env`
- No comandos destructivos sin confirmación
