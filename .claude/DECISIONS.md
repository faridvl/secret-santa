# DECISIONS.md

Por qué el código está como está. Una entrada por decisión.

## Hosting en Vercel y no en Cloudflare (2026-11-30)

Se desvía del estándar (OpenNext, wrangler, R2) por decisión del usuario. Sin `.dev.vars`,
`cf-typegen` ni scripts de deploy de Cloudflare. La base es Neon con Drizzle `neon-http`: cliente
por request y `db.batch` en lugar de transacciones interactivas.

## El sorteo se hace completo y una sola vez (2026-11-30)

Lo dispara el administrador con "Sortear". Nunca por persona al abrir el enlace: el último en
entrar podría quedar consigo mismo. La función pura `drawAssignments` usa backtracking con
candidatos barajados y lanza `DRAW_IMPOSSIBLE` o `DRAW_MIN_PARTICIPANTS`.

## Sin login: enlaces con token (2026-11-30)

Al crear el grupo salen dos enlaces: admin `/admin/{adminToken}` (nanoid 24, en la base solo su
SHA-256, se muestra una vez) y participantes `/g/{slug}` (nanoid 10, no adivinable).

## Reclamar un nombre con cookie httpOnly (2026-11-30)

El servidor genera un `claimToken` (nanoid 24), guarda su SHA-256 y lo pone en una cookie
httpOnly, `SameSite=Lax`, `Secure` en producción, 1 año, llamada `ss_{slug}`. Con ella el
dispositivo ve su asignación y edita su lista. Un nombre reclamado no se reclama de nuevo; el
admin puede liberarlo (borra el hash y conserva la lista de deseos).

## El admin no ve quién le regala a quién (2026-11-30)

Normalmente el admin también participa. Ve quién ya reclamó su nombre y si el sorteo está hecho.

## Reclamar y escribir la lista antes del sorteo (2026-11-30)

Se puede reclamar el nombre y escribir la lista de deseos antes del sorteo; la asignación aparece
cuando el admin sortea.

## Sorteo bloqueante, con "Deshacer" (2026-11-30)

Tras el sorteo, participantes y exclusiones quedan bloqueados. "Deshacer sorteo" (con
confirmación, porque quien ya vio su resultado lo verá cambiar) permite editar y volver a
sortear. Los reclamos se conservan.

## Mínimo 3 participantes y nombres únicos (2026-11-30)

Con 2 personas el sorteo es trivial (se tocan entre sí). Los nombres son únicos dentro del grupo,
comparados sin distinguir mayúsculas ni espacios de los bordes (índice único sobre
`lower(trim(name))`).

## Exclusiones bidireccionales (2026-11-30)

Si A–B está excluido, ni A le regala a B ni B a A.

## Presupuesto en colones y fecha opcionales (2026-11-30)

Presupuesto entero en colones y fecha del intercambio, ambos opcionales, en America/Costa_Rica.

## Lista de deseos de 500 caracteres (2026-11-30)

Texto libre, máximo 500. Solo la edita su dueño; solo la ve quien le regala, después del sorteo.

## Cualquiera crea un grupo desde la portada (2026-11-30)

Sin cuentas. Fuera de alcance: correos o mensajes automáticos, varios administradores, chat.

## Migraciones con script propio, no `drizzle-kit migrate` (2026-11-30)

`drizzle-kit migrate` usa un driver que no habla con el proxy HTTP local de Neon. `scripts/migrate.ts`
aplica la misma carpeta `drizzle/` con el cliente de la app, y sirve igual en local y en Neon.

## Postgres local en el puerto 5433 (2026-11-30)

El `docker-compose.yml` publica Postgres en 5433 para no chocar con otro Postgres en 5432.
