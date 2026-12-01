import { asc, eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Database } from '@/db/client';
import { groups, participants } from '@/db/schema';
import { ErrorCode } from '@/shared/errors/app-error';
import { costaRicaInputToIso } from '@/shared/utils/costa-rica-time';
import { createTestDb } from '@/test/test-db';
import { addParticipant } from './admin-participants.service';
import { claimName, updateMyWishlist } from './claims.service';
import { createGroup, drawGroup, getAdminGroup, updateWishlistDeadline } from './groups.service';

let db: Database;
let closeDb: () => Promise<void>;

beforeAll(async () => {
  ({ db, close: closeDb } = await createTestDb());
});

afterAll(async () => {
  await closeDb();
});

const DEADLINE_CR_INPUT = '2026-12-10T18:00';
const DEADLINE_UTC = '2026-12-11T00:00:00.000Z';
const ONE_SECOND_BEFORE = new Date('2026-12-10T23:59:59.000Z');
const AT_DEADLINE = new Date('2026-12-11T00:00:00.000Z');

async function setupClaimedGroup() {
  const { slug, adminToken } = await createGroup(db, { name: 'Navidad' });
  const ana = await addParticipant(db, adminToken, 'Ana');
  await addParticipant(db, adminToken, 'Beto');
  await addParticipant(db, adminToken, 'Carla');
  const { claimToken } = await claimName(db, slug, ana.id, null);
  return { slug, adminToken, claimToken };
}

async function readWishlist(adminToken: string, name: string): Promise<string> {
  const admin = await getAdminGroup(db, adminToken);
  const id = admin.participants.find((participant) => participant.name === name)!.id;
  const [row] = await db
    .select({ wishlist: participants.wishlist })
    .from(participants)
    .where(eq(participants.id, id));
  return row.wishlist;
}

async function snapshotDrawn(adminToken: string) {
  const admin = await getAdminGroup(db, adminToken);
  const [group] = await db
    .select({ id: groups.id, drawnAt: groups.drawnAt })
    .from(groups)
    .where(eq(groups.slug, admin.slug));
  const rows = await db
    .select({
      name: participants.name,
      receiverId: participants.receiverId,
      claimTokenHash: participants.claimTokenHash,
      wishlist: participants.wishlist,
    })
    .from(participants)
    .where(eq(participants.groupId, group.id))
    .orderBy(asc(participants.name));
  return { rows, drawnAt: group.drawnAt };
}

describe('fecha limite para editar las listas', () => {
  it('la hora de Costa Rica se guarda como el instante UTC', async () => {
    const { adminToken } = await setupClaimedGroup();
    const iso = costaRicaInputToIso(DEADLINE_CR_INPUT);
    const updated = await updateWishlistDeadline(db, adminToken, { wishlistDeadline: iso });
    expect(updated.wishlistDeadline).toBe(DEADLINE_UTC);
  });

  it('un segundo antes del limite se guarda; en el limite se rechaza y la lista queda igual', async () => {
    const { slug, adminToken, claimToken } = await setupClaimedGroup();
    await updateWishlistDeadline(db, adminToken, { wishlistDeadline: DEADLINE_UTC });

    await updateMyWishlist(db, slug, claimToken, 'Libros', ONE_SECOND_BEFORE);
    expect(await readWishlist(adminToken, 'Ana')).toBe('Libros');

    await expect(
      updateMyWishlist(db, slug, claimToken, 'Cambio tardio', AT_DEADLINE),
    ).rejects.toMatchObject({ code: ErrorCode.WISHLIST_DEADLINE_PASSED });
    expect(await readWishlist(adminToken, 'Ana')).toBe('Libros');
  });

  it('sin limite se guarda siempre', async () => {
    const { slug, adminToken, claimToken } = await setupClaimedGroup();
    await updateMyWishlist(db, slug, claimToken, 'Cafe', new Date('2099-01-01T00:00:00.000Z'));
    expect(await readWishlist(adminToken, 'Ana')).toBe('Cafe');
  });

  it('quitar el limite vencido permite volver a guardar', async () => {
    const { slug, adminToken, claimToken } = await setupClaimedGroup();
    await updateWishlistDeadline(db, adminToken, { wishlistDeadline: DEADLINE_UTC });
    await expect(
      updateMyWishlist(db, slug, claimToken, 'Tarde', AT_DEADLINE),
    ).rejects.toMatchObject({ code: ErrorCode.WISHLIST_DEADLINE_PASSED });

    const updated = await updateWishlistDeadline(db, adminToken, { wishlistDeadline: null });
    expect(updated.wishlistDeadline).toBeNull();
    await updateMyWishlist(db, slug, claimToken, 'Ahora si', AT_DEADLINE);
    expect(await readWishlist(adminToken, 'Ana')).toBe('Ahora si');
  });

  it('con el sorteo hecho se puede poner, cambiar y quitar sin tocar nada mas', async () => {
    const { adminToken } = await setupClaimedGroup();
    await drawGroup(db, adminToken);
    const before = await snapshotDrawn(adminToken);
    expect(before.drawnAt).not.toBeNull();

    const put = await updateWishlistDeadline(db, adminToken, { wishlistDeadline: DEADLINE_UTC });
    expect(put.wishlistDeadline).toBe(DEADLINE_UTC);
    const changed = await updateWishlistDeadline(db, adminToken, {
      wishlistDeadline: '2026-12-12T03:30:00.000Z',
    });
    expect(changed.wishlistDeadline).toBe('2026-12-12T03:30:00.000Z');
    const removed = await updateWishlistDeadline(db, adminToken, { wishlistDeadline: null });
    expect(removed.wishlistDeadline).toBeNull();
    expect(removed.drawnAt).not.toBeNull();

    expect(await snapshotDrawn(adminToken)).toEqual(before);
  });

  it('un token de administrador invalido responde 404', async () => {
    await expect(
      updateWishlistDeadline(db, 'token-que-no-existe', { wishlistDeadline: DEADLINE_UTC }),
    ).rejects.toMatchObject({ code: ErrorCode.NOT_FOUND });
  });
});
