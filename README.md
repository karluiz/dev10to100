# dev10to100 — Workshop GitHub Copilot CLI

**CleverIT Group · Workshop técnico de 1 día**

Repositorio oficial del workshop **dev10to100**. Aquí practicas GitHub Copilot CLI sobre una API realista (con bugs y tests incompletos a propósito), más material de curso para participantes e instructores.

---

## Objetivo del repositorio

Este proyecto combina:

1. **Proyecto de práctica**: API REST en Node.js/TypeScript (`src/`) para laboratorios.
2. **Material de formación**: guías por módulo (`docs/`), recursos de instructor (`instructor/`) y ejemplos de automatización (`scripts/`).

---

## Quickstart (5 minutos)

```bash
git clone https://github.com/karluiz/dev10to100
cd dev10to100
npm install
copilot /login
npm run dev
```

Verifica que la API esté arriba:

```bash
curl http://localhost:3000/health
```

Respuesta esperada:

```json
{ "status": "ok", "timestamp": "..." }
```

---

## Prerrequisitos

- Cuenta GitHub activa
- Node.js >= 18 (`node --version`)
- Git (`git --version`)
- Terminal (bash, zsh o PowerShell)
- Copilot CLI instalado:

```bash
# macOS / Linux
curl -fsSL https://gh.io/copilot-install | bash
# alternativa
npm install -g @github/copilot

# Windows
npm install -g @github/copilot
```

---

## Arquitectura del proyecto

```text
dev10to100/
├── src/
│   ├── server.ts      # Crea app Express, middleware, rutas y 404 JSON
│   ├── api/
│   │   ├── users.ts   # CRUD básico de usuarios (in-memory)
│   │   └── auth.ts    # Login/logout/me con sesiones en memoria
│   ├── utils.ts       # Helpers compartidos por rutas y tests
│   └── legacy/        # JS legacy para ejercicio de migración (Módulo 6)
├── __tests__/         # Jest + ts-jest (tests incompletos deliberadamente)
├── docs/              # Guías de participantes por módulo
├── instructor/        # Material del instructor
├── scripts/           # Automatización y ejemplos de uso CLI
└── AGENTS.md          # Convenciones de trabajo para agentes
```

**Nota:** La API usa almacenamiento en memoria (sin base de datos), ideal para iterar rápido durante el workshop.

---

## Comandos útiles

```bash
npm install             # Instalar dependencias
npm run dev             # Levantar API con ts-node
npm run build           # Compilar TypeScript -> dist/
npm start               # Ejecutar versión compilada
npm test                # Ejecutar test suite
npm run test:coverage   # Tests con cobertura
npm run test:watch      # Tests en modo watch
npm run lint            # ESLint en src/**/*.ts
```

Tests focalizados:

```bash
npx jest __tests__/utils.test.ts
npx jest --testNamePattern="validateEmail"
```

---

## Bugs deliberados del laboratorio

La API contiene errores intencionales para practicar debugging, pruebas y fixes:

| Archivo | Bug |
|---------|-----|
| `src/utils.ts` — `validateEmail` | Rechaza emails con subdominios (`user@mail.example.com`) |
| `src/utils.ts` — `getPage` | Paginación 0-indexed cuando la API espera 1-indexed |
| `src/api/users.ts` — `GET /users` | Falla si la lista de usuarios queda vacía |
| `src/api/auth.ts` — `GET /auth/me` | No valida expiración de token |

También hay tests incompletos en `__tests__/` (`it.todo` y casos comentados) que forman parte del ejercicio.

---

## Módulos del workshop

| # | Módulo | Duración | Documento |
|---|--------|----------|-----------|
| 0 | Setup del entorno | 45 min | [docs/modulo-0-setup.md](docs/modulo-0-setup.md) |
| 1 | Modo interactivo: fundamentos | 60 min | [docs/modulo-1-interactivo.md](docs/modulo-1-interactivo.md) |
| 2 | Capacidades agénticas core | 75 min | [docs/modulo-2-agente.md](docs/modulo-2-agente.md) |
| 3 | MCP y extensibilidad | 60 min | [docs/modulo-3-mcp.md](docs/modulo-3-mcp.md) |
| 4 | Workflows avanzados y automatización | 60 min | [docs/modulo-4-automatizacion.md](docs/modulo-4-automatizacion.md) |
| 5 | Seguridad y governance | 30 min | [docs/modulo-5-seguridad.md](docs/modulo-5-seguridad.md) |
| 6 | Caso real y cierre | 60 min | [docs/modulo-6-caso-real.md](docs/modulo-6-caso-real.md) |

Atajo: [Cheatsheet de comandos](docs/cheatsheet.md)

---

## Reglas para el workshop

- No modificar `src/legacy/` salvo en el módulo específico de migración.
- No “arreglar todo” al inicio: varios bugs están puestos intencionalmente.
- No subir secretos ni `.env`.
- No hacer push directo a `main`.
