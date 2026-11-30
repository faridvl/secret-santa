# CLAUDE.md

Índice para Claude Code. Lo que se carga siempre es corto; lo demás se lee a pedido.

@.claude/HANDOFF.md
@.claude/RULES.md
@.claude/ARCHITECTURE.md

## Qué es esto

**Secret Santa**: app web mobile first para organizar un amigo secreto. Sin cuentas: el
administrador y los participantes entran con enlaces. Español, trato de "tú". Hosting en Vercel,
base en Neon (Postgres) con Drizzle.

## Las tres reglas que más se rompen

1. **Colores por token, nunca hex suelto.** `bg-brand`, `text-ink-700`, `bg-cream`; su significado está en `src/shared/design/tokens.ts`.
2. **Texto visible en i18n**, con tildes: `t(TEXT.MODULO.CLAVE)`, nunca un string en el JSX.
3. **Los tokens nunca se guardan ni se registran en claro.** En la base va el SHA-256; el token
   solo viaja en el enlace o en la cookie httpOnly.

## Comandos

```bash
npm run db:up        # Postgres + proxy HTTP de Neon en Docker (antes: skill docker)
npm run db:migrate   # aplica drizzle/ a la base de DATABASE_URL
npm run dev          # :3000 (con DATABASE_URL=pglite://./.pglite-data no necesita Docker: migra al arrancar)
npm run lint
npm run typecheck    # next typegen + tsc 7
npm run test         # vitest
npm run db:generate  # migración nueva tras tocar src/db/schema
```

Antes de cada commit: `lint`, `typecheck` y `test` limpios. `build` solo al cerrar el lote.

## Leer a pedido

| Archivo | Cuándo |
|---|---|
| `.claude/DECISIONS.md` | El porqué de una decisión (una entrada fechada cada una) |
| `.claude/STATUS.md` | Fases, qué quedó hecho y qué falta |
| `.claude/DESIGN.md` | Diseño completo: pantallas, modelo de datos, casos del sorteo |
| `.claude/ENDPOINTS.md` | Contrato del API: rutas, cuerpos, errores y reglas de acceso |

## Proyecto de referencia

`E:\Proyectos\React\vitrinas`: capas, componentes genéricos, tokens y docs. Aquí el hosting es
Vercel y no Cloudflare (ver DECISIONS).
