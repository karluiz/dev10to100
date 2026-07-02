# Spec de diseño — Prompt Vault MVP

Fecha: 2026-07-02  
Estado: Draft aprobado en conversación (pendiente revisión final del usuario)

## 1. Objetivo del MVP

Construir un **Prompt Vault** con **Next.js 15 + Server Functions + MongoDB local** para:

- guardar prompts rápidamente,
- buscarlos y filtrarlos con baja fricción,
- operar con autenticación básica email/password.

El MVP es **desktop-first** y usa **tema claro**.

## 2. Alcance funcional

### Incluido en MVP

- Registro/login con email/password.
- Crear, editar y guardar prompts.
- Buscar prompts por texto.
- Filtrar por tags, carpeta y favorito.
- Marcar/desmarcar favorito.
- Vista principal tipo workspace.

### Fuera de alcance (MVP)

- Login social.
- Marketplace o monetización.
- Tema oscuro.
- Colaboración multiusuario avanzada.

## 3. Arquitectura propuesta (aprobada)

Se adopta enfoque **route-centric**:

- **App Router (Next.js 15)** para rutas y layout.
- **Server Actions** desde formularios shadcn para operaciones de escritura.
- **Server Functions** por caso de uso:
  - `auth/login`
  - `auth/register`
  - `prompts/create`
  - `prompts/update`
  - `prompts/search`
  - `prompts/toggleFavorite`
  - `folders/list`
  - `tags/list`
- **MongoDB local** como persistencia primaria.

Este enfoque prioriza velocidad de entrega y simplicidad del MVP.

## 4. Diseño de UI (3 opciones evaluadas)

### Opción A — Quick Capture
Pantalla centrada en creación rápida con mínima distracción.

### Opción B — Split Workspace (**seleccionada**)
Sidebar con navegación/filtros + panel editor principal + acciones contextuales.

### Opción C — Dashboard Cards
Vista de métricas y acciones rápidas antes de edición detallada.

### Decisión de diseño
Se selecciona **B · Split Workspace** como base por balance entre productividad de creación y navegación del vault.

## 5. Pantallas MVP

1. Login/Register.
2. Vault Workspace (Split):
   - Sidebar: carpetas, tags, recientes.
   - Main: editor y detalle del prompt.
   - Actions: guardar, favorito, duplicar (opcional MVP+1).
3. Modal o panel para detalle de prompt.

## 6. Modelo de datos (Mongo local)

### `users`
- `_id`
- `email` (unique)
- `passwordHash`
- `createdAt`
- `updatedAt`

### `prompts`
- `_id`
- `userId`
- `title`
- `content`
- `tags[]`
- `folderId` (nullable)
- `isFavorite` (boolean)
- `createdAt`
- `updatedAt`

### `folders`
- `_id`
- `userId`
- `name`
- `createdAt`

### `sessions`
- `_id`
- `userId`
- `token` / `sessionId`
- `expiresAt`

## 7. Flujo de datos

### Crear/guardar prompt
UI form (shadcn) -> Server Action -> Server Function `createPrompt`/`updatePrompt` -> Mongo -> revalidate list.

### Buscar/filtrar
Input search + filtros (tags/carpeta/favorito) -> Server Function `searchPrompts` -> render lista.

## 8. Manejo de errores

- **Errores de validación:** mensajes inline en campos + toast.
- **Errores de negocio:** feedback claro en UI sin perder estado del formulario.
- **Errores de infraestructura (Mongo/Auth):** banner con retry explícito.
- **Logging server-side:** eventos críticos de auth/create/search.

## 9. Stack UI (shadcn)

Componentes base:

- `Card`, `Input`, `Textarea`, `Button`
- `Badge` (tags)
- `Dialog`/`Sheet` (detalle/edición contextual)
- `Tabs` (filtros por vista)
- `Toast` (feedback de acciones)

## 10. Testing strategy

- **Unit tests:** validaciones y lógica de servicios de prompts/auth.
- **Integration tests:** server functions críticas (create/search/login).
- **E2E smoke:** login -> create prompt -> search -> favorite.

## 11. Criterios de éxito del MVP

- Usuario autenticado puede crear y guardar un prompt en < 10 segundos.
- Búsqueda devuelve resultados esperados por texto y filtros.
- Favoritos y carpetas persisten correctamente en Mongo local.
- Flujo principal funciona sin errores bloqueantes en desktop.

