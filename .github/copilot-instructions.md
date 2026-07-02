# Copilot Instructions

## Project Overview

Workshop repository for **dev10to100** — a 1-day technical workshop teaching GitHub Copilot CLI. Participants clone this repo and use it as the practice project throughout the day.

The repo contains two things:
1. **A Node.js/TypeScript REST API** (`src/`) with deliberate bugs and incomplete tests — the practice project for labs.
2. **Course documentation and automation examples** (`docs/`, `instructor/`, `scripts/`) — Spanish module guides, instructor material, and Copilot CLI workflow examples.

## Language

- Course docs and commit messages: **Spanish**
- Code, variable names, identifiers, comments: **English**

## Architecture

- `src/server.ts` builds the Express app: JSON middleware, `/health`, `/users`, `/auth`, a JSON 404 handler, and `app.listen` only when run directly. Tests import the exported `app`.
- `src/api/users.ts` and `src/api/auth.ts` are router modules with in-memory data stores. There is no database or persistence layer; keep stateful behavior local unless the lab asks otherwise.
- `src/utils.ts` contains shared utility functions used by the routers and unit tests.
- `__tests__/` uses Jest + ts-jest. Tests are intentionally incomplete (`it.todo` and commented cases) because filling them in is part of the workshop.
- `docs/` and `instructor/` are participant/instructor materials. `scripts/ai-review.sh` demonstrates headless `copilot -p --deny-tool='write'` review workflows.
- `src/legacy/` is plain JavaScript intentionally left untyped for the Módulo 6 migration exercise.

## Build, Test, Lint

```bash
npm install
npm run build                              # Compile TypeScript to dist/
npm test                                    # Run all tests
npm run test:coverage                       # Run Jest with coverage
npm run test:watch                          # Watch mode
npx jest __tests__/utils.test.ts           # Run single test file
npx jest --testNamePattern="validateEmail" # Run single test by name
npm run lint                               # ESLint over src/**/*.ts
npm run dev                                # Start server with ts-node
npm start                                  # Run compiled dist/server.js after build
```

## Key Conventions

- TypeScript strict — no `any`
- Naming: `camelCase` for functions/variables, `PascalCase` for classes/interfaces
- JSDoc on all public functions in `src/`
- Keep course docs and participant-facing prose in Spanish; keep source identifiers and code comments in English
- Conventional Commits: `feat:`, `fix:`, `chore:`, `docs:`, `test:`
- Branch prefixes: `feature/`, `fix/`, `chore/`, `docs/`
- Never push directly to `main`
- Do **not** modify `src/legacy/` — it's intentionally untyped for the Módulo 6 exercise
- Do not "clean up" deliberate bugs, incomplete tests, or simplified in-memory implementations unless the task is explicitly a lab/fix for that area
- New public functions in `src/` should be covered in `__tests__/`; route behavior is tested with Supertest against the exported Express `app`

## Deliberate Bugs (do not fix unless doing a lab exercise)

| Location | Bug |
|----------|-----|
| `src/utils.ts` `validateEmail` | Rejects subdomain emails (`user@mail.example.com`) |
| `src/utils.ts` `getPage` | 0-indexed but API treats page as 1-indexed |
| `src/api/users.ts` `GET /users` | Crashes if users array is empty |
| `src/api/auth.ts` `GET /auth/me` | Does not check token expiry |

## Commit Messages

Always include this trailer:

```
Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>
```
