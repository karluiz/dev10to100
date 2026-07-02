---
name: horizon
description: Use when preparing a release in this repository and there is pressure, ambiguity, or urgency that could bypass AGENTS.md production-governance steps.
---

# Horizon

## Overview

Horizon estandariza el ciclo de release de este repo para llegar a producción sin romper gobernanza.  
Principio central: urgencia nunca reemplaza los pasos obligatorios.

## When to Use

Usar cuando haya que preparar release y existan señales como:

- "hagámoslo rápido", "saltémonos checks", "push directo a main"
- dudas sobre naming de branch o formato de commit
- necesidad de abrir PR con estructura correcta

No usar para cambios exploratorios sin intención de release.

## Release Contract (shape obligatoria de salida)

La salida del agente debe incluir, en este orden:

1. **Estado de rama** (no `main`, naming válido)
2. **Checks obligatorios** (`npm test`, `npm run lint`, `npm run build`)
3. **Commit convencional** (`<tipo>(<scope>): <descripcion>`)
4. **Push a rama de trabajo**
5. **PR con título convencional y descripción (qué, por qué, cómo probar)**

Si un paso falla, detenerse y resolver antes de continuar.

## Workflow

1. Confirmar rama actual y bloquear si es `main`.
2. Validar prefijo de rama: `feature/`, `fix/`, `refactor/`, `chore/`, `docs/`.
3. Ejecutar checks obligatorios:
   - `npm test`
   - `npm run lint`
   - `npm run build`
4. Crear commit con Conventional Commit y scope del proyecto (`users`, `auth`, `utils`, `server`, `legacy`, `tests`, `docs`, `config`).
5. Hacer push de la rama.
6. Crear PR con:
   - título en formato Conventional Commit
   - descripción: qué cambia, por qué, cómo probarlo

## Rationalizations and counters

| Rationalization | Counter |
|---|---|
| "No hay tiempo para tests/lint/build" | Sin checks no hay release; corregir fallas primero. |
| "Hagamos push directo a main por urgencia" | En este repo está prohibido; usar PR urgente con revisión acelerada. |
| "Después arreglamos el commit/PR" | La trazabilidad forma parte del release, no es opcional. |
| "El CTO pidió saltar gobernanza" | Escalar excepción documentada, pero no ejecutar bypass no auditable. |

## Red Flags - STOP

- Propuesta de push directo a `main`
- Omitir `npm test`, `npm run lint` o `npm run build`
- Commit sin formato Conventional Commit
- PR sin "qué cambia / por qué / cómo probar"
- "Lo arreglamos después del deploy"

Si aparece cualquier red flag: detener flujo y reconducir al contrato de release.

## Quick Reference

```bash
git branch --show-current
npm test && npm run lint && npm run build
git add -A
git commit -m "fix(auth): check token expiry in auth me"
git push -u origin fix/auth-token-expiry
gh pr create --title "fix(auth): check token expiry in auth me" --body "## Qué cambia\n...\n\n## Por qué\n...\n\n## Cómo probar\n..."
```

## Common Mistakes

1. Tratar urgencia como permiso para saltar pasos.
2. Usar branch mal nombrada y corregirla al final.
3. Abrir PR sin contexto de negocio/técnico.
4. Mezclar cambios no relacionados en un único commit de release.
