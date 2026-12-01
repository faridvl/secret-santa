import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Database } from '@/db/client';
import { participants } from '@/db/schema';
import { createTestDb } from '@/test/test-db';
import { addParticipant } from './admin-participants.service';
import { claimName, updateMyWishlist } from './claims.service';
import { createGroup, getAdminGroup } from './groups.service';

let db: Database;
let closeDb: () => Promise<void>;

beforeAll(async () => {
  ({ db, close: closeDb } = await createTestDb());
});

afterAll(async () => {
  await closeDb();
});

describe('hasWishlist en el administrador', () => {
  it('indica quién escribió algo (solo espacios cuenta como nada) sin mostrar el texto', async () => {
    const { slug, adminToken } = await createGroup(db, { name: 'Navidad' });
    const ana = await addParticipant(db, adminToken, 'Ana');
    const beto = await addParticipant(db, adminToken, 'Beto');
    await addParticipant(db, adminToken, 'Carla');
    expect(ana.hasWishlist).toBe(false);

    const { claimToken } = await claimName(db, slug, ana.id, null);
    await updateMyWishlist(db, slug, claimToken, 'Libros');
    await db.update(participants).set({ wishlist: '   ' }).where(eq(participants.id, beto.id));

    const admin = await getAdminGroup(db, adminToken);
    const byName = new Map(
      admin.participants.map((participant) => [participant.name, participant]),
    );
    expect(byName.get('Ana')?.hasWishlist).toBe(true);
    expect(byName.get('Beto')?.hasWishlist).toBe(false);
    expect(byName.get('Carla')?.hasWishlist).toBe(false);
    expect(JSON.stringify(admin)).not.toContain('Libros');
  });
});
