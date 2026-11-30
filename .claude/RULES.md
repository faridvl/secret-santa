# RULES.md

Reglas duras propias de Secret Santa. Las generales (container + hook, i18n con `TEXT`, tokens de
color, `Typography`, formularios, flujo Route Handler → Service → Repository, `AppError`, fechas,
React Query) están en las skills `estandares-frontend`, `estandares-api` y `estandares-proyecto`:
no se repiten acá.

## 1. Tokens y secretos

- Un token (admin, reclamo) se genera con `nanoid(24)`; en la base solo va su SHA-256. Nunca se
  guarda, se registra ni se devuelve de nuevo en claro después de crearlo.
- El token de un grupo nunca abre otro: toda consulta de admin o de participante filtra por el
  `group_id` que sale del token o del slug.
- Una asignación (`receiver_id`) solo se devuelve a su dueño, identificado por la cookie `ss_{slug}`.
  El admin no la ve.

## 2. Sorteo

- Se hace con `drawAssignments` (`src/shared/draw/`), completo y una sola vez. Nunca por persona.
- Después del sorteo, participantes y exclusiones no se editan; solo "Deshacer sorteo".

## 3. Datos

- Neon con `neon-http`: cliente por request (`getDb()`), sin transacciones interactivas. Lo que
  toca varias tablas va en `db.batch`.
- Fechas en America/Costa_Rica; presupuesto en colones, entero.
- Nombres únicos por grupo comparando sin mayúsculas ni espacios de los bordes (índice
  `participants_group_name_unique`).

## 4. UI

- Mobile first: botones principales alcanzables en 375x600; inputs `text-base`.
- Un dato vacío muestra "Sin registrar", nunca un hueco.
