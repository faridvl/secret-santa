# Secret Santa — diseño

App web mobile first para organizar un intercambio de regalos (amigo secreto). Proyecto
`E:\Proyectos\React\secret-santa`, neurona personal. Español, trato de "tú".

## Decidido por el usuario

- **Un solo link con dropdown** para los participantes. Al elegir su nombre, ese nombre queda
  **reclamado** y desaparece del dropdown para los demás.
- Extras: **exclusiones** (pares que no se pueden tocar), **presupuesto y fecha** del intercambio,
  **lista de deseos** por persona.
- Hosting en **Vercel** (se desvía del estándar Cloudflare: decisión del usuario).

## Decisiones técnicas (registrar en DECISIONS.md)

1. **El sorteo se hace completo y una sola vez**, cuando el administrador pulsa "Sortear". Nunca
   por persona al abrir el link (el último podría quedar consigo mismo).
2. **Sin login.** Al crear el grupo se generan dos links:
   - Admin: `/admin/{adminToken}` (nanoid 24). En DB solo se guarda el SHA-256 del token.
     Se muestra una vez con botón de copiar y aviso de guardarlo.
   - Participantes: `/g/{slug}` (nanoid 10, no adivinable).
3. **Reclamar nombre:** el servidor genera un `claimToken` (nanoid 24), guarda su SHA-256 en el
   participante y lo pone en una cookie httpOnly, `SameSite=Lax`, `Secure` en producción, 1 año,
   nombre `ss_{slug}`. Con esa cookie el dispositivo ve su asignación y edita su lista de deseos.
   Un nombre reclamado no se puede volver a reclamar. El admin puede **liberar** un nombre (si
   alguien eligió mal o cambió de celular): borra el hash, conserva la lista de deseos.
4. **El admin no ve quién le regala a quién** (normalmente también participa). Ve quién ya
   reclamó su nombre y si el sorteo está hecho.
5. Se puede reclamar el nombre y escribir la lista de deseos **antes** del sorteo; la asignación
   aparece cuando el admin sortea.
6. Después del sorteo los participantes y exclusiones quedan **bloqueados**. El admin puede
   "Deshacer sorteo" (con confirmación: quien ya vio su resultado lo verá cambiar) para editar y
   volver a sortear. Los reclamos se conservan.
7. Mínimo **3 participantes** para sortear. Nombres únicos dentro del grupo (sin distinguir
   mayúsculas ni tildes al comparar).
8. Exclusiones **bidireccionales**: si A–B está excluido, ni A le regala a B ni B a A.
9. Presupuesto en colones (entero, opcional) y fecha del intercambio (opcional), en
   America/Costa_Rica.
10. Lista de deseos: texto libre, máximo 500 caracteres. Solo la edita su dueño; solo la ve quien
    le regala (después del sorteo).
11. Cualquiera puede crear un grupo desde la portada (sin cuentas).

## Algoritmo del sorteo

Función pura `drawAssignments(participantIds, exclusions, random = Math.random)` que devuelve
`Map<giverId, receiverId>` o lanza `AppError` con código `DRAW_IMPOSSIBLE` / `DRAW_MIN_PARTICIPANTS`.
Backtracking con orden aleatorio (barajar candidatos) y restricciones: nadie se tiene a sí mismo,
nadie a un excluido, cada receptor una sola vez.

Casos que deben pasar (pruebas unitarias):

| Entrada | Resultado esperado |
|---|---|
| A, B, C sin exclusiones | 3 asignaciones, nadie a sí mismo, cada uno recibe exactamente una vez |
| A, B, C, D con exclusiones A–B y C–D | A y B le regalan a C o D; C y D le regalan a A o B; válido |
| A, B, C con exclusión A–B | A solo podría darle a C y B también → `DRAW_IMPOSSIBLE` |
| A, B | `DRAW_MIN_PARTICIPANTS` |
| 10 personas, 1000 corridas | todas válidas, y aparecen al menos 2 resultados distintos |
| A, B, C, D, E con A excluido de B, C y D | A le regala a E; válido |

## Modelo de datos (Neon + Drizzle)

- `groups`: id (uuid), slug (único), name, admin_token_hash, budget_amount (int, null),
  exchange_date (date, null), drawn_at (timestamptz, null), created_at.
- `participants`: id (uuid), group_id (fk cascade), name, claim_token_hash (null), claimed_at
  (null), wishlist (text, default ''), receiver_id (uuid null, fk participants), created_at.
  Único (group_id, nombre normalizado).
- `exclusions`: id, group_id (fk cascade), participant_a_id, participant_b_id (fk cascade).

## Pantallas

1. **Portada `/`**: explica en una línea y formulario "Crear grupo" (nombre del grupo,
   presupuesto opcional, fecha opcional). Al crear → pantalla con los dos links (admin para
   guardar, participantes para compartir), botón copiar y botón "Compartir por WhatsApp"
   (`https://wa.me/?text=`).
2. **Admin `/admin/{token}`**: datos del grupo (editar nombre/presupuesto/fecha), lista de
   participantes (agregar, quitar, estado "ya eligió su nombre" + liberar), exclusiones (elegir
   dos personas), link para compartir, botón "Sortear" / "Deshacer sorteo".
3. **Participante `/g/{slug}`**:
   - Sin cookie: nombre del grupo, presupuesto, fecha y dropdown con los nombres libres +
     "Soy yo" con confirmación ("¿Seguro que eres X? Después no podrás cambiarlo").
   - Con cookie, antes del sorteo: "Hola X, el sorteo aún no se hace" + editar mi lista de deseos.
   - Con cookie, después del sorteo: "Te toca regalarle a **Y**" (revelación con toque visual),
     lista de deseos de Y, presupuesto y fecha, y mi propia lista editable.

## Fuera de alcance

Cuentas, correos o mensajes automáticos, varios administradores, chat.

## Puntos de riesgo

Tokens y aislamiento entre grupos (un token de un grupo nunca abre otro), que una asignación solo
la vea su dueño, algoritmo del sorteo, esquema y migraciones, deploy.
