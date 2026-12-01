import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Database } from '@/db/client';
import { groups, participants } from '@/db/schema';
import { ErrorCode } from '@/shared/errors/app-error';
import { createTestDb } from '@/test/test-db';
import { addParticipant, releaseName } from './admin-participants.service';
import { claimName, updateMyWishlist } from './claims.service';
import { createGroup, drawGroup, getPublicGroup } from './groups.service';
import { createRecoveryLink, isRecoveryKeyValid } from './recovery.service';

let db: Database;
let closeDb: () => Promise<void>;

beforeAll(async () => {
  ({ db, close: closeDb } = await createTestDb());
});

afterAll(async () => {
  await closeDb();
});

const KEY_PREFIX = '/recuperar/';

function keyOf(path: string): string {
  return path.slice(path.indexOf(KEY_PREFIX) + KEY_PREFIX.length);
}

async function expectCode(promise: Promise<unknown>, code: ErrorCode) {
  await expect(promise).rejects.toMatchObject({ code });
}

async function rowsOf(slug: string) {
  return db
    .select({
      id: participants.id,
      name: participants.name,
      claimTokenHash: participants.claimTokenHash,
      claimedAt: participants.claimedAt,
      receiverId: participants.receiverId,
      wishlist: participants.wishlist,
    })
    .from(participants)
    .innerJoin(groups, eq(groups.id, participants.groupId))
    .where(eq(groups.slug, slug))
    .orderBy(participants.name);
}

async function navidad(draw: boolean) {
  const { slug, adminToken } = await createGroup(db, { name: 'Navidad' });
  const ana = await addParticipant(db, adminToken, 'Ana');
  const beto = await addParticipant(db, adminToken, 'Beto');
  const carla = await addParticipant(db, adminToken, 'Carla');
  await addParticipant(db, adminToken, 'Dani');
  const anaClaim = await claimName(db, slug, ana.id, null);
  await claimName(db, slug, beto.id, null);
  await updateMyWishlist(db, slug, anaClaim.claimToken, 'Libros');
  if (draw) await drawGroup(db, adminToken);
  return { slug, adminToken, ana, beto, carla, anaToken: anaClaim.claimToken };
}

describe('llave de recuperación', () => {
  it('resuelve a Ana con su receptor y lista, y el token original sigue valiendo', async () => {
    const { slug, adminToken, ana, anaToken } = await navidad(true);
    const { path } = await createRecoveryLink(db, adminToken, ana.id);
    expect(path.startsWith(`/g/${slug}/recuperar/`)).toBe(true);
    const key = keyOf(path);

    const byKey = await getPublicGroup(db, slug, key);
    const byToken = await getPublicGroup(db, slug, anaToken);
    expect(byKey.me).toEqual({ id: ana.id, name: 'Ana', wishlist: 'Libros' });
    expect(byKey.receiver).not.toBeNull();
    expect(byKey.receiver).toEqual(byToken.receiver);
    expect(byKey.me).toEqual(byToken.me);
    expect(await isRecoveryKeyValid(db, slug, key)).toBe(true);
  });

  it('también sirve para escribir la lista y para impedir un segundo nombre', async () => {
    const { slug, adminToken, ana, carla } = await navidad(true);
    const key = keyOf((await createRecoveryLink(db, adminToken, ana.id)).path);

    await updateMyWishlist(db, slug, key, 'Café');
    expect((await getPublicGroup(db, slug, key)).me?.wishlist).toBe('Café');
    await expectCode(claimName(db, slug, carla.id, key), ErrorCode.DEVICE_ALREADY_CLAIMED);
  });

  it('generarla no cambia ninguna fila', async () => {
    const { slug, adminToken, ana } = await navidad(true);
    const before = await rowsOf(slug);
    await createRecoveryLink(db, adminToken, ana.id);
    expect(await rowsOf(slug)).toEqual(before);
  });

  it('con el id de Beto o una firma alterada no resuelve a nadie', async () => {
    const { slug, adminToken, ana, beto } = await navidad(true);
    const key = keyOf((await createRecoveryLink(db, adminToken, ana.id)).path);
    const [, , signature] = key.split('.');
    const swapped = `r.${beto.id}.${signature}`;
    const flipped = `r.${ana.id}.${signature.startsWith('A') ? 'B' : 'A'}${signature.slice(1)}`;

    for (const forged of [swapped, flipped]) {
      expect((await getPublicGroup(db, slug, forged)).me).toBeNull();
      expect(await isRecoveryKeyValid(db, slug, forged)).toBe(false);
      await expectCode(updateMyWishlist(db, slug, forged, 'x'), ErrorCode.UNAUTHORIZED);
    }
  });

  it('con el slug de otro grupo no resuelve a nadie', async () => {
    const { adminToken, ana } = await navidad(true);
    const other = await navidad(true);
    const key = keyOf((await createRecoveryLink(db, adminToken, ana.id)).path);

    expect((await getPublicGroup(db, other.slug, key)).me).toBeNull();
    expect(await isRecoveryKeyValid(db, other.slug, key)).toBe(false);
  });

  it('muere sola si la persona libera el nombre y lo vuelve a elegir', async () => {
    const { slug, adminToken, ana } = await navidad(false);
    const key = keyOf((await createRecoveryLink(db, adminToken, ana.id)).path);

    await releaseName(db, adminToken, ana.id);
    expect((await getPublicGroup(db, slug, key)).me).toBeNull();
    await claimName(db, slug, ana.id, null);
    expect((await getPublicGroup(db, slug, key)).me).toBeNull();
  });

  it('para Carla, que no eligió nombre, es 409', async () => {
    const { adminToken, carla } = await navidad(true);
    await expectCode(createRecoveryLink(db, adminToken, carla.id), ErrorCode.CONFLICT);
  });

  it('con el token de admin de otro grupo es 404', async () => {
    const { ana } = await navidad(true);
    const other = await navidad(true);
    await expectCode(createRecoveryLink(db, other.adminToken, ana.id), ErrorCode.NOT_FOUND);
    await expectCode(createRecoveryLink(db, 'no-existe', ana.id), ErrorCode.NOT_FOUND);
    await expectCode(createRecoveryLink(db, other.adminToken, 'no-uuid'), ErrorCode.NOT_FOUND);
  });

  it('funciona en un grupo sin sortear', async () => {
    const { slug, adminToken, ana } = await navidad(false);
    const key = keyOf((await createRecoveryLink(db, adminToken, ana.id)).path);
    const view = await getPublicGroup(db, slug, key);
    expect(view.me?.name).toBe('Ana');
    expect(view.receiver).toBeNull();
  });

  it('liberar con el sorteo hecho sigue siendo 409', async () => {
    const { adminToken, ana } = await navidad(true);
    await expectCode(releaseName(db, adminToken, ana.id), ErrorCode.GROUP_ALREADY_DRAWN);
  });
});
