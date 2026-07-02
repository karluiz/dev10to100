# Spec: Skill horizon para ciclo de release

**Fecha:** 2026-07-02  
**Tema:** Skill reusable para ejecutar un ciclo de release respetando AGENTS.md

## Contexto y objetivo

Se necesita una skill llamada `horizon` que guíe al agente en un ciclo de release seguro y repetible para este repositorio. La skill debe impedir atajos bajo presión (por ejemplo, saltar checks o push directo a `main`) y mantener la dinámica definida en `AGENTS.md`.

## Hallazgos RED (baseline sin skill)

En escenarios de presión, un agente:

1. Sí respetó checks técnicos (`test/lint/build`) en algunos casos.
2. Pero aceptó romper gobernanza en al menos un caso: release sin PR y commit no convencional.
3. Mostró comportamiento inconsistente según tipo de presión (urgencia, autoridad, costo hundido).

Esto confirma la necesidad de una skill disciplinaria específica.

## Alternativas consideradas

### Opción A (recomendada): Skill disciplinaria en `skills/horizon/SKILL.md`

- Pros: reusable, explícita, fácil de descubrir, codifica guardrails y checklist.
- Contras: requiere mantenerla alineada si cambia AGENTS.md.

### Opción B: solo ampliar AGENTS.md con más reglas

- Pros: cero archivos nuevos.
- Contras: menos accionable para ejecución paso a paso; no optimiza descubrimiento por skill.

### Opción C: script shell de release

- Pros: automatiza comandos.
- Contras: no cubre decisiones contextuales ni redacción de commit/PR; más rígido.

## Diseño aprobado por defecto (asunción autopilot)

Dado que el usuario no está disponible durante esta ejecución, se adopta Opción A como diseño por defecto para avanzar sin bloqueo.

## Diseño de la skill

### 1. Alcance funcional

`horizon` cubre flujo desde rama de trabajo hasta PR listo para merge:

- Validaciones obligatorias (`npm test`, `npm run lint`, `npm run build`)
- Política de ramas (`feature/`, `fix/`, `refactor/`, `chore/`, `docs/`)
- Convención de commits (`<tipo>(<scope>): ...`)
- Apertura de PR con título y descripción requeridos
- Prohibición de push directo a `main`

### 2. Componentes internos del documento

- Frontmatter con `name` y `description` optimizados para descubrimiento
- Sección “When to Use”
- Flujo operativo numerado
- Tabla de racionalizaciones comunes
- Lista de red flags
- Quick reference de comandos
- Common mistakes

### 3. Manejo de errores y presión

La skill debe transformar presión en control:

- Si algún check falla, detener release y corregir
- Si piden saltar gobernanza, rechazar y ofrecer vía urgente compatible
- Si falta información de `scope`/branch, solicitarla antes de seguir

### 4. Estrategia de validación

- Re-ejecutar escenarios de presión con referencia explícita a `horizon`
- Confirmar que el agente mantiene: checks + PR + commit convencional + no push a main

## Criterios de éxito

1. Existe `skills/horizon/SKILL.md` con frontmatter válido.
2. La skill es descubrible por síntomas de release bajo presión.
3. El flujo operativo refleja AGENTS.md de este repositorio.
4. En pruebas post-creación, el agente no propone saltarse PR o push directo a main.
