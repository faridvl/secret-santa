# STATUS.md

Estado del proyecto. Se actualiza al cerrar cada fase.

## Fases

| Fase | Estado |
|---|---|
| 1. Base: estructura, docs, esquema, sorteo | Completa (2026-11-30), falta aplicar la migración en Docker |
| 2. API: grupos, participantes, exclusiones, sorteo, reclamo | Completa (2026-11-30), probada con PGlite |
| 3. Pantallas: portada, admin, participante | Completa (2026-11-30), recorrido real a 375px con PGlite |
| 4. Deploy: Vercel + Neon | Pendiente |

## Fase 1

- Hecho: estructura de carpetas, providers, tokens de la paleta, esquema y migración
  `0000`, `drawAssignments` con sus 6 casos de aceptación, docs del repo.
- Falta: aplicar la migración en la base Docker local (Docker no arrancó; ver HANDOFF).
