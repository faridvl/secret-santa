import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Database } from '@/db/client';
import { participants } from '@/db/schema';
import { buildClaimCookie, readClaimToken } from '@/shared/api/http/claim-cookie';
import { ErrorCode } from '@/shared/errors/app-error';
import { findGroupBySlug } from '../repositories/groups.repo';
import { createTestDb } from '@/test/test-db';
import {
  addExclusion,
  addParticipant,
  releaseName,
  removeParticipant,
} from './admin-participants.service';
import { claimName, updateMyWishlist } from './claims.service';
import {
  createGroup,
  drawGroup,
  getAdminGroup,
  getPublicGroup,
  undoDrawGroup,
  updateAdminGroup,
} from './groups.service';

let db: Database;
let closeDb: () => Promise<void>;

beforeAll(async () => {
  ({ db, close: closeDb } = await createTestDb());
});

afterAll(async () => {
  await closeDb();
});

/** Un dispositivo: guarda lo que el servidor le puso en `Set-Cookie` y lo reenvía. */
class Device {
  private cookie: string | null = null;

  receive(slug: string, claimToken: string) {
    this.cookie = buildClaimCookie(slug, claimToken).split(';')[0];
  }

  request(): Request {
    return new Request('http://localhost/api', {
      headers: this.cookie ? { cookie: this.cookie } : {},
    });
  }

  token(slug: string): string | null {
    return readClaimToken(this.request(), slug);
  }
}

async function setupGroup(names: string[]) {
  const { slug, adminToken } = await createGroup(db, { name: 'Navidad' });
  const ids = new Map<string, string>();
  for (const name of names) {
    ids.set(name, (await addParticipant(db, adminToken, name)).id);
  }
  return { slug, adminToken, ids };
}

async function claimAs(device: Device, slug: string, participantId: string) {
  const result = await claimName(db, slug, participantId, device.token(slug));
  device.receive(slug, result.claimToken);
  return result;
}

async function requireGroupId(slug: string): Promise<string> {
  const group = await findGroupBySlug(db, slug);
  return group!.id;
}

async function expectCode(promise: Promise<unknown>, code: ErrorCode) {
  await expect(promise).rejects.toMatchObject({ code });
}

describe('reclamar un nombre', () => {
  it('un nombre ya reclamado responde 409', async () => {
    const { slug, ids } = await setupGroup(['Ana', 'Beto', 'Carla']);
    await claimAs(new Device(), slug, ids.get('Ana')!);
    await expectCode(claimName(db, slug, ids.get('Ana')!, null), ErrorCode.NAME_ALREADY_CLAIMED);
  });

  it('dos reclamos simultaneos del mismo nombre: solo uno gana', async () => {
    const { slug, ids } = await setupGroup(['Ana', 'Beto', 'Carla']);
    const results = await Promise.allSettled([
      claimName(db, slug, ids.get('Ana')!, null),
      claimName(db, slug, ids.get('Ana')!, null),
    ]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    const rejected = results.find((result) => result.status === 'rejected');
    expect(rejected).toMatchObject({ reason: { code: ErrorCode.NAME_ALREADY_CLAIMED } });
  });

  it('un dispositivo con un reclamo valido no reclama otro nombre', async () => {
    const { slug, ids } = await setupGroup(['Ana', 'Beto', 'Carla']);
    const device = new Device();
    await claimAs(device, slug, ids.get('Ana')!);
    await expectCode(
      claimName(db, slug, ids.get('Beto')!, device.token(slug)),
      ErrorCode.DEVICE_ALREADY_CLAIMED,
    );
  });

  it('un id de otro grupo o mal formado es 404', async () => {
    const first = await setupGroup(['Ana', 'Beto', 'Carla']);
    const second = await setupGroup(['Dani', 'Eli', 'Fer']);
    await expectCode(claimName(db, first.slug, second.ids.get('Dani')!, null), ErrorCode.NOT_FOUND);
    await expectCode(claimName(db, first.slug, 'no-es-uuid', null), ErrorCode.NOT_FOUND);
  });

  it('liberar un nombre lo deja libre y conserva la lista de deseos', async () => {
    const { slug, adminToken, ids } = await setupGroup(['Ana', 'Beto', 'Carla']);
    const device = new Device();
    await claimAs(device, slug, ids.get('Ana')!);
    await updateMyWishlist(db, slug, device.token(slug), 'Libros');

    await releaseName(db, adminToken, ids.get('Ana')!);

    const publicView = await getPublicGroup(db, slug, device.token(slug));
    expect(publicView.me).toBeNull();
    expect(publicView.freeParticipants.map(({ name }) => name)).toContain('Ana');
    const again = await claimName(db, slug, ids.get('Ana')!, null);
    expect(again.participant.wishlist).toBe('Libros');
  });

  it('la lista de deseos solo se edita con cookie valida', async () => {
    const { slug } = await setupGroup(['Ana', 'Beto', 'Carla']);
    await expectCode(updateMyWishlist(db, slug, null, 'x'), ErrorCode.UNAUTHORIZED);
    await expectCode(updateMyWishlist(db, slug, 'token-falso', 'x'), ErrorCode.UNAUTHORIZED);
  });
});

describe('administrador', () => {
  it('el token de un grupo no sirve con ids de otro: 404', async () => {
    const first = await setupGroup(['Ana', 'Beto', 'Carla']);
    const second = await setupGroup(['Dani', 'Eli', 'Fer']);
    const foreignId = second.ids.get('Dani')!;

    await expectCode(removeParticipant(db, first.adminToken, foreignId), ErrorCode.NOT_FOUND);
    await expectCode(releaseName(db, first.adminToken, foreignId), ErrorCode.NOT_FOUND);
    await expectCode(
      addExclusion(db, first.adminToken, first.ids.get('Ana')!, foreignId),
      ErrorCode.NOT_FOUND,
    );
    const stillThere = await getAdminGroup(db, second.adminToken);
    expect(stillThere.participants).toHaveLength(3);
  });

  it('un token inexistente es 404 sin revelar el grupo', async () => {
    await expectCode(getAdminGroup(db, 'no-existe'), ErrorCode.NOT_FOUND);
    await expectCode(drawGroup(db, 'no-existe'), ErrorCode.NOT_FOUND);
  });

  it('"Ana" y "ána " son el mismo nombre', async () => {
    const { adminToken } = await setupGroup(['Ana']);
    await expectCode(addParticipant(db, adminToken, 'ána '), ErrorCode.DUPLICATE_NAME);
    await expectCode(addParticipant(db, adminToken, 'ANA'), ErrorCode.DUPLICATE_NAME);
  });

  it('exclusiones: no A=B, ni repetidas en cualquier orden', async () => {
    const { adminToken, ids } = await setupGroup(['Ana', 'Beto', 'Carla']);
    const ana = ids.get('Ana')!;
    const beto = ids.get('Beto')!;
    await expectCode(addExclusion(db, adminToken, ana, ana), ErrorCode.VALIDATION);
    await addExclusion(db, adminToken, ana, beto);
    await expectCode(addExclusion(db, adminToken, beto, ana), ErrorCode.DUPLICATE_EXCLUSION);
  });

  it('editar el grupo se permite aun sorteado', async () => {
    const { adminToken } = await setupGroup(['Ana', 'Beto', 'Carla']);
    await drawGroup(db, adminToken);
    const updated = await updateAdminGroup(db, adminToken, {
      name: 'Fiesta',
      budgetAmount: 10000,
      exchangeDate: '2026-12-24',
    });
    expect(updated).toMatchObject({
      name: 'Fiesta',
      budgetAmount: 10000,
      exchangeDate: '2026-12-24',
    });
  });
});

describe('sorteo', () => {
  it('agregar un participante despues de sortear es 409; al deshacer vuelve a permitirse', async () => {
    const { adminToken } = await setupGroup(['Ana', 'Beto', 'Carla']);
    await drawGroup(db, adminToken);
    await expectCode(addParticipant(db, adminToken, 'Dani'), ErrorCode.GROUP_ALREADY_DRAWN);
    await undoDrawGroup(db, adminToken);
    await expect(addParticipant(db, adminToken, 'Dani')).resolves.toMatchObject({ name: 'Dani' });
  });

  it('sortear dos veces es 409 y deshacer sin sorteo tambien', async () => {
    const { adminToken } = await setupGroup(['Ana', 'Beto', 'Carla']);
    await expectCode(undoDrawGroup(db, adminToken), ErrorCode.GROUP_NOT_DRAWN);
    await drawGroup(db, adminToken);
    await expectCode(drawGroup(db, adminToken), ErrorCode.GROUP_ALREADY_DRAWN);
  });

  it('dos sorteos del mismo grupo a la vez: uno gana, el otro es 409 y la asignación es completa y válida', async () => {
    const { slug, adminToken, ids } = await setupGroup(['Ana', 'Beto', 'Carla', 'Dani', 'Eva']);
    const results = await Promise.allSettled([
      drawGroup(db, adminToken),
      drawGroup(db, adminToken),
    ]);
    expect(results.filter((result) => result.status === 'fulfilled')).toHaveLength(1);
    const rejected = results.find((result) => result.status === 'rejected');
    expect(rejected).toMatchObject({ reason: { code: ErrorCode.GROUP_ALREADY_DRAWN } });

    const rows = await db
      .select({ id: participants.id, receiverId: participants.receiverId })
      .from(participants)
      .where(eq(participants.groupId, await requireGroupId(slug)));
    expect(rows).toHaveLength(ids.size);
    const receivers = rows.map((row) => row.receiverId);
    expect(receivers.every((receiverId) => receiverId !== null)).toBe(true);
    expect(new Set(receivers).size).toBe(ids.size);
    expect(rows.every((row) => row.receiverId !== row.id)).toBe(true);
    expect((await getAdminGroup(db, adminToken)).drawnAt).not.toBeNull();
  });

  it('un participante agregado entre la lectura y la escritura: DRAW_CONFLICT, sin sortear y sin receptores', async () => {
    const { slug, adminToken } = await setupGroup(['Ana', 'Beto', 'Carla', 'Dani']);
    const groupId = await requireGroupId(slug);
    await expectCode(
      drawGroup(db, adminToken, {
        beforeWrite: async () => {
          await db.insert(participants).values({ groupId, name: 'Eva', nameKey: 'eva' });
        },
      }),
      ErrorCode.DRAW_CONFLICT,
    );
    expect((await getAdminGroup(db, adminToken)).drawnAt).toBeNull();
    const rows = await db
      .select({ receiverId: participants.receiverId })
      .from(participants)
      .where(eq(participants.groupId, groupId));
    expect(rows).toHaveLength(5);
    expect(rows.every((row) => row.receiverId === null)).toBe(true);
  });

  it('con menos de 3 participantes: DRAW_MIN_PARTICIPANTS', async () => {
    const { adminToken } = await setupGroup(['Ana', 'Beto']);
    await expectCode(drawGroup(db, adminToken), ErrorCode.DRAW_MIN_PARTICIPANTS);
  });

  it('A, B, C con la exclusion A-B: DRAW_IMPOSSIBLE', async () => {
    const { adminToken, ids } = await setupGroup(['A', 'B', 'C']);
    await addExclusion(db, adminToken, ids.get('A')!, ids.get('B')!);
    await expectCode(drawGroup(db, adminToken), ErrorCode.DRAW_IMPOSSIBLE);
    const admin = await getAdminGroup(db, adminToken);
    expect(admin.drawnAt).toBeNull();
  });

  it('GET sin cookie no trae me ni receiver; con la cookie de Ana solo su receptor', async () => {
    const { slug, adminToken, ids } = await setupGroup(['Ana', 'Beto', 'Carla', 'Dani']);
    const ana = new Device();
    await claimAs(ana, slug, ids.get('Ana')!);
    await drawGroup(db, adminToken);

    const anonymous = await getPublicGroup(db, slug, new Device().token(slug));
    expect(anonymous).toMatchObject({ isDrawn: true, me: null, receiver: null });
    expect(JSON.stringify(anonymous)).not.toMatch(/hash|receiverId/i);

    const mine = await getPublicGroup(db, slug, ana.token(slug));
    expect(mine.me).toMatchObject({ name: 'Ana' });
    expect(mine.receiver).not.toBeNull();
    expect(mine.receiver!.name).not.toBe('Ana');
    expect(Object.keys(mine.receiver!).sort()).toEqual(['name', 'wishlist']);
  });
});

describe('flujo completo', () => {
  it('crear, 4 participantes, exclusion, 2 reclamos, sorteo, cada uno ve lo suyo, deshacer', async () => {
    const created = await createGroup(db, { name: 'Oficina', budgetAmount: 15000 });
    expect(created.adminToken).toHaveLength(24);
    const { slug, adminToken } = created;

    const ids = new Map<string, string>();
    for (const name of ['Ana', 'Beto', 'Carla', 'Dani']) {
      ids.set(name, (await addParticipant(db, adminToken, name)).id);
    }
    await addExclusion(db, adminToken, ids.get('Ana')!, ids.get('Beto')!);

    const anaPhone = new Device();
    const betoPhone = new Device();
    await claimAs(anaPhone, slug, ids.get('Ana')!);
    await claimAs(betoPhone, slug, ids.get('Beto')!);
    await updateMyWishlist(db, slug, anaPhone.token(slug), 'Cafe');
    await updateMyWishlist(db, slug, betoPhone.token(slug), 'Te');

    const beforeDraw = await getPublicGroup(db, slug, null);
    expect(beforeDraw.freeParticipants.map(({ name }) => name).sort()).toEqual(['Carla', 'Dani']);

    const admin = await getAdminGroup(db, adminToken);
    expect(admin.participants.filter(({ claimed }) => claimed)).toHaveLength(2);
    expect(admin.exclusions).toHaveLength(1);
    expect(JSON.stringify(admin)).not.toMatch(/receiver|hash/i);

    const state = await drawGroup(db, adminToken);
    expect(state.drawnAt).not.toBeNull();

    const anaView = await getPublicGroup(db, slug, anaPhone.token(slug));
    const betoView = await getPublicGroup(db, slug, betoPhone.token(slug));
    expect(anaView.me?.name).toBe('Ana');
    expect(betoView.me?.name).toBe('Beto');
    expect(['Carla', 'Dani']).toContain(anaView.receiver?.name);
    expect(['Carla', 'Dani']).toContain(betoView.receiver?.name);
    expect(anaView.receiver?.name).not.toBe(betoView.receiver?.name);

    const undone = await undoDrawGroup(db, adminToken);
    expect(undone.drawnAt).toBeNull();
    const afterUndo = await getPublicGroup(db, slug, anaPhone.token(slug));
    expect(afterUndo).toMatchObject({ isDrawn: false, receiver: null });
    expect(afterUndo.me?.name).toBe('Ana');
  });
});
