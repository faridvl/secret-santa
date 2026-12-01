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
comparados sin distinguir mayúsculas, tildes ni espacios sobrantes (índice único sobre
`(group_id, name_key)`, ver "Nombres duplicados por `name_key`").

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

## Nombres duplicados por `name_key` (2026-11-30)

Un nombre es duplicado si coincide ignorando mayúsculas, tildes y espacios repetidos o de los extremos
("Ana" y "ána " son el mismo). Se normaliza (NFD, sin marcas, minúsculas, espacios colapsados) en
`name_key`, con índice único `(group_id, name_key)`; el insert usa `onConflictDoNothing` y, sin fila,
responde `DUPLICATE_NAME`. La migración `0001` rellena `name_key` de las filas existentes antes del NOT NULL.

## Reclamo atómico y un reclamo por dispositivo (2026-11-30)

`UPDATE ... WHERE claim_token_hash IS NULL`: sin filas actualizadas es 409 `NAME_ALREADY_CLAIMED`
(o 404 si el participante no existe en el grupo), así dos reclamos simultáneos no pueden ganar los dos.
Un dispositivo con cookie válida en el grupo no reclama otro nombre (`DEVICE_ALREADY_CLAIMED`).
La lista de deseos sin cookie válida es 401 `UNAUTHORIZED`. Un token de admin inválido es 404, no 401,
para no revelar si existe.

## Cookie `ss_{slug}` leída y escrita a mano (2026-11-30)

Se arma el `Set-Cookie` y se lee el header `Cookie` sin `next/headers`, para que los services y sus
pruebas no dependan del runtime de Next. En la base solo queda el SHA-256 del token.

## `runBatch` y PGlite (2026-11-30)

neon-http no tiene transacciones y usa `db.batch`; PGlite (pruebas) no lo tiene. `runBatch` usa
`batch` si existe y si no ejecuta en secuencia. El sorteo marca el grupo solo si `drawn_at` es nulo.
Las pruebas de services corren contra PGlite con las migraciones reales, sin HTTP real ni Neon.

## Base local sin Docker con PGlite (2026-11-30)

Si `DATABASE_URL` empieza con `pglite://<carpeta>`, `getDb()` devuelve una instancia de PGlite
persistente en esa carpeta (`.pglite-data/`, ignorada en git). Como `getDb()` es síncrono, la
instancia se abre y migra en `src/instrumentation.ts` y se guarda en `globalThis`
(`src/db/local-db-registry.ts`, sin importar PGlite para no arrastrarlo al bundle). Con
`NODE_ENV=production` se lanza error al abrirlo y al pedirlo: nunca puede usarse en Vercel.
`@electric-sql/pglite` va en `serverExternalPackages`. `npm run db:migrate` con `pglite://` no hace
nada: las migraciones se aplican al arrancar `dev`.

## Sorteo por emparejamiento y escritura guardada (2026-11-30)

El sorteo usa emparejamiento bipartito (Kuhn) con dadores y candidatos barajados: si no hay emparejamiento perfecto lanza `DRAW_IMPOSSIBLE` de inmediato y, si lo hay, la asignación sale del propio emparejamiento (sin backtracking, sin tope de pasos). La distribución no es uniforme sobre todas las asignaciones válidas, pero es suficiente para un amigo secreto.

Cada `setReceiverQuery` solo actualiza si el grupo sigue sin sortear y van ordenados por id. `markGroupDrawnQuery` marca solo si `drawn_at` es nulo y los participantes con receptor son todos los del grupo e iguales a las asignaciones calculadas; sin fila marcada el servicio responde `GROUP_ALREADY_DRAWN` (otro sorteo ganó) o limpia lo escrito y responde `DRAW_CONFLICT` (409, cambiaron los participantes). `runBatch` sin `batch` (PGlite) encola los lotes por base para comportarse como la transacción de Neon. La ruta del sorteo declara `maxDuration = 10`.

## Después del sorteo no se libera un nombre (2026-11-30)

`release` responde 409 `GROUP_ALREADY_DRAWN` con el grupo sorteado: para cambiar algo hay que deshacer el
sorteo. Liberar permitía que cualquiera, incluido el admin, reclamara ese nombre y viera la asignación.

## Sortear con nombres sin reclamar sigue permitido (2026-11-30)

El API no lo impide. La pantalla del admin avisará quiénes faltan por reclamar y pedirá confirmación
antes de sortear (pendiente en la UI).

## Topes por grupo y cierre de la base (2026-11-30)

Máximo 100 participantes y 300 exclusiones (`group-limits.ts`); pasarse es 409 `GROUP_LIMIT_REACHED`. El
tope se revisa antes de insertar, sin candado: dos altas simultáneas justo en el límite podrían pasarlo por
una o dos filas, algo aceptable para este uso. La migración `0002` agrega el índice único del par de
exclusión sin orden (`group_id, least(a, b), greatest(a, b)`, generado por drizzle-kit desde el esquema) y el
único de `groups.admin_token_hash`; `insertExclusion` usa `onConflictDoNothing` y sin fila responde
`DUPLICATE_EXCLUSION`.

## Logs de errores sin datos sensibles (2026-11-30)

`withErrorHandling` registra solo `name`, `code` y `message`; de un error de base, un mensaje fijo y el
código de Postgres. Nunca la consulta ni sus parámetros (revelarían quién le regala a quién). Una cookie
`ss_{slug}` mal codificada se trata como ausente.


## Vista previa al compartir y colores de las imágenes (2026-11-30)

`/` y `/g/{slug}` traen Open Graph y Twitter card con imagen generada (`opengraph-image.tsx`; `twitter-image.tsx` la reexporta). La del grupo muestra su nombre, presupuesto y fecha, y cae a la genérica si el slug no existe o la base falla. `metadataBase` no se fija: Next lo deduce en Vercel de `VERCEL_PROJECT_PRODUCTION_URL`.

Excepción a "ningún hex": `ImageResponse` usa Satori, que no lee CSS ni Tailwind, así que `src/shared/design/og-palette.ts` copia los valores de `globals.css` como constantes nombradas. Solo las imágenes OG las usan; si cambia un tono en `globals.css`, se cambia también ahí.

## Resultado oculto hasta abrir el regalo (2026-11-30)

Después del sorteo, quien entra ve un regalo cerrado y el botón "Abrir mi regalo"; el nombre, el presupuesto y la lista de deseos de su amigo secreto salen al abrirlo, con el confeti. Se recuerda por dispositivo (`localStorage`, `ss_revealed_{slug}`), así que la próxima visita lo muestra abierto. Es solo visual: el API sigue mandando `receiver`.

## Imagen del grupo sin emojis y en caché (2026-11-30)

La imagen OG de `/g/{slug}` dibuja el nombre sin emojis (`stripEmoji`) porque Satori descarga cada emoji de un CDN al generarla, y con un nombre lleno de emojis la vista previa de WhatsApp no cargaba. El título del link sí los conserva. La imagen se cachea 10 minutos (`revalidate = 600`). Si el nombre es solo emojis, va la imagen genérica.

## Recuperar el lugar con una llave firmada (2026-11-30)

Quien pierde su navegador recupera su lugar desde el panel: `POST /admin/{token}/participants/{id}/recovery` devuelve `/g/{slug}/recuperar/{llave}` y esa ruta pone la cookie `ss_{slug}` con la llave. La llave es `r.<id>.<firma>`, con firma = HMAC-SHA256 (base64url) con clave `groups.admin_token_hash` y mensaje `<id>.<claim_token_hash>`: sin esquema ni variable nueva, solo el servidor la fabrica, vale para una sola persona de un solo grupo y muere sola si el nombre se libera o se vuelve a elegir. No invalida el dispositivo original y no escribe en la base. Liberar un nombre sigue permitido solo antes del sorteo. Se descartó un link personal por persona para todos porque el dueño quiere un solo link para el grupo.

## Fecha límite para editar las listas (2026-11-30)

`groups.wishlist_deadline` (timestamptz, nullable) y `PUT /admin/{token}/wishlist-deadline`. Con la fecha vencida, `PUT /groups/{slug}/me/wishlist` responde 409 `WISHLIST_DEADLINE_PASSED` y la lista se sigue viendo; sin fecha todo igual. La fecha se puede poner, mover o quitar en cualquier momento, también con el sorteo hecho y con una hora pasada: es una excepción a "lo sorteado no se modifica" porque solo escribe esa columna, nunca asignaciones, nombres ni listas. El control es del servidor; la pantalla del participante lo refleja y oculta el editor al vencer.

Hora de Costa Rica (`America/Costa_Rica`, UTC-6 sin horario de verano): la base guarda el instante y el formulario del administrador trabaja en hora local de Costa Rica con conversión explícita (`src/shared/utils/costa-rica-time.ts`, sin librerías de fechas). El API viaja en ISO 8601.

Migración `0003_groups_wishlist_deadline` solo aditiva (`ALTER TABLE "groups" ADD COLUMN "wishlist_deadline" timestamp with time zone`). Debe aplicarse en producción antes de publicar el código: el código nuevo selecciona la columna y fallaría sin ella.
