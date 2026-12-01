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

App completa en producción: Vercel + Neon, en `https://secretsanta.fvillacis.com` (CNAME en Cloudflare,
DNS only). Probado en Neon real: `db.batch`, migraciones y cookie `Secure`. `main` = `develop`; un push a
`main` publica en producción.

Último lote: vista previa al compartir (OG genérica y por grupo, sin ₡ porque la fuente no lo trae), pegar
una lista de nombres (`POST /admin/{token}/participants/bulk`), confeti al ver a quién le regalas
(`canvas-confetti`, respeta reduced-motion) y "Mis grupos" en la portada (localStorage del navegador).
Uso personal: pruebas mínimas (lint, typecheck, vitest), sin build local.

## Qué sigue

- Rama `feat/mis-grupos-y-fecha-limite` lista y sin subir (falta el OK del usuario): enlace "Mis grupos" en
  el panel y en cada grupo, y fecha límite para editar las listas (el organizador la pone en cualquier
  momento, también con el sorteo hecho; hora de Costa Rica; ver `DECISIONS.md`).
- **Antes de publicar esa rama hay que aplicar `drizzle/0003_groups_wishlist_deadline.sql` en Neon**: el
  código nuevo lee la columna y sin ella producción falla. Es una columna opcional; no toca datos.
- Ya publicado: "Recuperar acceso" e insignia "Sin lista". Falta que el usuario lo use en el grupo real.
- Hay un grupo real ya sorteado en producción: nada puede cambiar asignaciones, nombres elegidos ni listas.
  Todos entran por el link único del grupo; el usuario no quiere links por persona.
- Pendiente: probar "Copiar link" en Safari/iOS real. Idea sin pedir: borrar el grupo de prueba
  "Prueba técnica (borrar)" en producción.
- Sin probar en navegador: el confeti, y en "Mis grupos" el botón Quitar y la limpieza por 404.

## Preguntas abiertas

- La migración aún no se aplicó en la base de Docker local: Docker no arrancó (socket trabado,
  hay que reiniciar Windows y correr el script de la skill `docker`). Se validó con PGlite.
- El relleno de `name_key` en la `0001` usa `lower(trim(name))` y no `normalizeName` (tildes, espacios
  repetidos). Solo importaría si existiera una base con datos previos; hoy no hay.
