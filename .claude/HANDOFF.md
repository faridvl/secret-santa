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

Ronda 1 de correcciones (revisión de seguridad): sorteo hecho (5cacd24) y backend hecho (liberar bloqueado
tras sortear, cookie malformada, migración 0002 con índices únicos, topes 100/300, logs sin SQL).
Parte 1 de 3 de pantallas hecha: portada ("Crear otro grupo", prefijo ₡) y participantes del admin.
Parte 2 de 3 hecha: aviso de nombres sin reclamar antes de sortear (confirm-dialog), error inline de sorteo
(DRAW_IMPOSSIBLE/CONFLICT/MIN_PARTICIPANTS, sin toast), pantalla posterior al sorteo sin repeticiones con el link
colapsado, e `icon.svg` (sin 404 en consola). Parte 3 de 3 hecha (`/g/[slug]`): modal con foco en confirmar, sin nombres libres con ayuda, "¿Quién eres?", resultado con "Hola, X" y animación pop-in (respeta reduced-motion), lista de deseos con Guardar solo si hay cambios. QA de pantalla a 375 px pasado: escritura rápida, aviso de pendientes, resultado, deshacer, sorteo imposible, dos pestañas, nombres largos, reduced-motion, sin red (mutaciones con `networkMode: 'always'` y mensaje "No hay conexión"), tope de 100 y consola limpia.

Falta probar con Neon real: `db.batch`, la migración 0002 y la cookie `Secure` en producción.

## Qué sigue

- En GitHub (`faridvl/secret-santa`, público): `develop` tiene la app; `main` solo el commit inicial. Pasar a `main` con un PR cuando se haga el deploy.
- Fase 4: deploy en Vercel con Neon real (el usuario crea las cuentas).

## Preguntas abiertas

- La migración aún no se aplicó en la base de Docker local: Docker no arrancó (socket trabado,
  hay que reiniciar Windows y correr el script de la skill `docker`). Se validó con PGlite.
- El relleno de `name_key` en la `0001` usa `lower(trim(name))` y no `normalizeName` (tildes, espacios
  repetidos). Solo importaría si existiera una base con datos previos; hoy no hay.
