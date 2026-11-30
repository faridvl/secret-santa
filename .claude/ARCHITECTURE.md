# ARCHITECTURE.md

## Stack

Next 16 (App Router) · React 19 · TypeScript estricto (tsc 7 para `typecheck`) · Tailwind 4 ·
i18next · TanStack Query · react-hook-form + Zod 4 · sonner · lucide-react · Drizzle + Neon
(`neon-http`) · vitest. Hosting: Vercel.

## Capas

```
Container → hook → React Query → Route Handler (withErrorHandling) → Service → Repository → Drizzle
```

`AppError(ErrorCode.X, mensaje)` lleva el código; el status HTTP sale de `ERROR_HTTP_STATUS`.
Las respuestas son `{ data }` o `{ message, code }`.

## Carpetas (`src/`)

| Carpeta | Qué hay |
|---|---|
| `app/` | Rutas, layout, `globals.css` (tokens en `@theme`) |
| `components/common/` | Componentes genéricos (`Button`, `Typography`) |
| `components/providers/` | `AppProviders` (React Query, toasts, i18n, Zod en español) |
| `db/` | `client.ts` (`getDb()`), `schema/` (groups, participants, exclusions) |
| `shared/api/` | Cliente HTTP, `withErrorHandling`, `HttpStatus`, config |
| `shared/config/` | `server-env.ts` (`DATABASE_URL` validado con Zod) |
| `shared/design/` | `tokens.ts`: significado de cada token de color |
| `shared/draw/` | `drawAssignments`, función pura del sorteo, con sus pruebas |
| `shared/errors/` | `AppError`, `ErrorCode` |
| `shared/i18n/` | Instancias de i18next (cliente y servidor) |
| `static/texts/` | `i18n.ts` (`TEXT`) y `es.json` |

## Base de datos

Tres tablas: `groups`, `participants`, `exclusions` (ver `.claude/DESIGN.md`). Migraciones en
`drizzle/`, aplicadas con `npm run db:migrate` (script propio con el cliente de la app, que sirve
igual en local y en Neon).

En local, `docker-compose.yml` levanta Postgres (puerto 5433) y el proxy HTTP de Neon (4444).
`getDb()` apunta `neonConfig.fetchEndpoint` al proxy solo cuando `DATABASE_URL` es localhost.

## Paleta

`brand` (rojo) es el único acento de acción; `pine` (verde) y `cream` (crema) son apoyo y fondo;
`ink` es el texto, en grises cálidos.
