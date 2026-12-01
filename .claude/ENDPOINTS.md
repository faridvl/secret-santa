# ENDPOINTS.md

Respuesta exitosa: `{ "data": ... }` (204 sin cuerpo). Error: `{ "message", "code" }`; el estado sale de
`ERROR_HTTP_STATUS`. Base: `/api`.

## Participante

| Método y ruta | Cuerpo | Respuesta |
|---|---|---|
| `POST /groups` | `{ name, budgetAmount?, exchangeDate? }` | 201 `{ slug, adminToken }` (el token solo se muestra aquí; en la base va su SHA-256) |
| `GET /groups/{slug}` | | Datos públicos y nombres libres. Con cookie `ss_{slug}` válida agrega `me` y, si hay sorteo, `receiver` (nombre y lista de deseos). Nunca hashes ni asignaciones ajenas. Incluye `wishlistDeadline` (ISO 8601 en UTC o `null`) |
| `POST /groups/{slug}/claim` | `{ participantId }` | Reclama el nombre y pone la cookie (httpOnly, SameSite=Lax, Secure en producción, 1 año). 409 `NAME_ALREADY_CLAIMED` si ya lo tomaron; 409 `DEVICE_ALREADY_CLAIMED` si el dispositivo ya tiene un reclamo válido en ese grupo |
| `PUT /groups/{slug}/me/wishlist` | `{ wishlist }` (máx. 500) | Solo con cookie válida; sin ella 401 `UNAUTHORIZED`. 409 `WISHLIST_DEADLINE_PASSED` si el grupo tiene fecha límite y ya pasó (no escribe nada) |
| `GET /g/{slug}/recuperar/{llave}` | | Página, no API (route handler). Si la llave vale para ese grupo, pone la cookie `ss_{slug}` con la llave como valor (mismas opciones que el reclamo) y responde 303 a `/g/{slug}`; si no vale, 303 sin cookie. No escribe en la base. La llave se acepta en lugar del token en `GET /groups/{slug}`, `PUT /groups/{slug}/me/wishlist` y `POST /groups/{slug}/claim` |

## Admin (`{token}` en la ruta, comparado por hash; token inválido: 404 `GROUP_NOT_FOUND`)

| Método y ruta | Cuerpo | Notas |
|---|---|---|
| `GET /admin/{token}` | | Grupo, participantes (con `claimed` y `hasWishlist`, solo si escribió algo; nunca el texto) y exclusiones. Sin quién le regala a quién. Incluye `wishlistDeadline` |
| `PATCH /admin/{token}` | `{ name?, budgetAmount?, exchangeDate? }` | Permitido aun sorteado |
| `PUT /admin/{token}/wishlist-deadline` | `{ wishlistDeadline: string \| null }` | ISO 8601 con offset o UTC (`2026-12-11T00:00:00Z`); `null` quita el límite. Permitido aun sorteado y con fecha pasada; no toca asignaciones, nombres ni listas. Devuelve el grupo admin. 400 si el formato no es válido; 404 con token inválido |
| `POST /admin/{token}/participants` | `{ name }` | 201. 409 `DUPLICATE_NAME`; 409 `GROUP_ALREADY_DRAWN`; 409 `GROUP_LIMIT_REACHED` (100 participantes) |
| `POST /admin/{token}/participants/bulk` | `{ names }` (máx. 100) | 201 `{ added, skipped }`. Recorta cada nombre y descarta vacíos; repetidos en la lista o ya existentes (mismo criterio de `name_key`) van a `skipped`, no son error. 400 si un nombre pasa de 60 caracteres (no agrega ninguno); 409 `GROUP_LIMIT_REACHED` si existentes + nuevos pasan de 100 (no agrega ninguno); 409 `GROUP_ALREADY_DRAWN` |
| `DELETE /admin/{token}/participants/{id}` | | 204. 409 `GROUP_ALREADY_DRAWN` |
| `POST /admin/{token}/participants/{id}/release` | | 204. Borra hash y `claimed_at`; conserva la lista de deseos. 409 `GROUP_ALREADY_DRAWN` si ya se sorteó |
| `POST /admin/{token}/participants/{id}/recovery` | | `{ data: { path } }` con `/g/{slug}/recuperar/{llave}` (ruta relativa). No escribe en la base; funciona con o sin sorteo. 404 si la persona no es del grupo; 409 `CONFLICT` si aún no eligió su nombre |
| `POST /admin/{token}/exclusions` | `{ participantAId, participantBId }` | 201. 400 si A=B; 404 si alguno es de otro grupo; 409 `DUPLICATE_EXCLUSION` (cualquier orden, también por índice único); 409 `GROUP_ALREADY_DRAWN`; 409 `GROUP_LIMIT_REACHED` (300 exclusiones) |
| `DELETE /admin/{token}/exclusions/{id}` | | 204. 409 `GROUP_ALREADY_DRAWN` |
| `POST /admin/{token}/draw` | | 409 `GROUP_ALREADY_DRAWN`; 409 `DRAW_CONFLICT`; 422 `DRAW_MIN_PARTICIPANTS`; 422 `DRAW_IMPOSSIBLE` |
| `POST /admin/{token}/undo-draw` | | 409 `GROUP_NOT_DRAWN` si no había sorteo |

Todo id de la ruta se busca junto con el `group_id` resuelto: un id de otro grupo o mal formado es 404.
