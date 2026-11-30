# HANDOFF.md

## Qué quiere el usuario

Una app de amigo secreto, mobile first, en español. Un solo enlace para los participantes con
dropdown de nombres; al elegir uno, queda reclamado. Extras: exclusiones, presupuesto y fecha,
lista de deseos. Diseño completo en `.claude/DESIGN.md`.

## Reglas confirmadas

- Hosting en Vercel (desvío del estándar Cloudflare, decisión del usuario).
- Sin cuentas ni correos automáticos. Cualquiera puede crear un grupo.
- El sorteo se hace completo y una sola vez; el admin no ve quién le regala a quién.

## En qué estamos

Fases 1 (base), 2 (API) y 3 (pantallas) hechas: route handlers, services, repositories, queries y mutations
de TanStack Query (contrato en `.claude/ENDPOINTS.md`). Services probados con vitest contra PGlite
(sin HTTP real ni Neon). Pantallas: `/` (crear grupo), `/admin/[token]` y `/g/[slug]`, iguales a `.claude/mockup-pantallas.html`; `npm run dev` usa PGlite local.

## Qué sigue

- Fase 4: deploy en Vercel con Neon real (el usuario crea las cuentas).

## Preguntas abiertas

- La migración aún no se aplicó en la base de Docker local: Docker no arrancó (socket trabado,
  hay que reiniciar Windows y correr el script de la skill `docker`). Se validó con PGlite.
