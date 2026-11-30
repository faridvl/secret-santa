import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Database } from '@/db/client';
import { GROUP_MAX_EXCLUSIONS, GROUP_MAX_PARTICIPANTS } from '@/shared/constants/group-limits';
import { ErrorCode } from '@/shared/errors/app-error';
import { createTestDb } from '@/test/test-db';
import { insertExclusion } from '../repositories/exclusions.repo';
import {
  addExclusion,
  addParticipant,
  addParticipantsBulk,
  releaseName,
} from './admin-participants.service';
import { claimName } from './claims.service';
import { createGroup, drawGroup, undoDrawGroup } from './groups.service';

let db: Database;
let closeDb: () => Promise<void>;

beforeAll(async () => {
  ({ db, close: closeDb } = await createTestDb());
});

afterAll(async () => {
  await closeDb();
});

async function expectCode(promise: Promise<unknown>, code: ErrorCode) {
  await expect(promise).rejects.toMatchObject({ code });
}

describe('liberar un nombre', () => {
  it('después del sorteo es 409; al deshacerlo vuelve a permitirse', async () => {
    const { slug, adminToken } = await createGroup(db, { name: 'Navidad' });
    const ana = await addParticipant(db, adminToken, 'Ana');
    await addParticipant(db, adminToken, 'Beto');
    await addParticipant(db, adminToken, 'Carla');
    await claimName(db, slug, ana.id, null);
    await drawGroup(db, adminToken);

    await expectCode(releaseName(db, adminToken, ana.id), ErrorCode.GROUP_ALREADY_DRAWN);

    await undoDrawGroup(db, adminToken);
    await releaseName(db, adminToken, ana.id);
  });
});

describe('topes por grupo', () => {
  it('el participante 101 es 409 GROUP_LIMIT_REACHED y otro grupo no se ve afectado', async () => {
    const { adminToken } = await createGroup(db, { name: 'Grande' });
    for (let index = 0; index < GROUP_MAX_PARTICIPANTS; index += 1) {
      await addParticipant(db, adminToken, `Persona ${index}`);
    }
    await expectCode(addParticipant(db, adminToken, 'Una más'), ErrorCode.GROUP_LIMIT_REACHED);

    const other = await createGroup(db, { name: 'Chico' });
    await addParticipant(db, other.adminToken, 'Ana');
  });

  it('la exclusión 301 es 409 GROUP_LIMIT_REACHED; el par repetido sigue siendo DUPLICATE_EXCLUSION', async () => {
    const { adminToken } = await createGroup(db, { name: 'Excluyente' });
    const people = [];
    // 25 personas dan exactamente 300 pares distintos; la 26.ª aporta el par que sobra.
    for (let index = 0; index < 26; index += 1) {
      people.push(await addParticipant(db, adminToken, `Persona ${index}`));
    }
    const groupExclusions = await fillExclusions(
      adminToken,
      people.slice(0, 25).map((p) => p.id),
    );
    expect(groupExclusions).toBe(GROUP_MAX_EXCLUSIONS);

    await expectCode(
      addExclusion(db, adminToken, people[0].id, people[25].id),
      ErrorCode.GROUP_LIMIT_REACHED,
    );
    await expectCode(
      addExclusion(db, adminToken, people[1].id, people[0].id),
      ErrorCode.DUPLICATE_EXCLUSION,
    );
  });
});

describe('exclusión duplicada en la base', () => {
  it('el índice único rechaza el par invertido aunque el chequeo previo no lo vea', async () => {
    const { adminToken } = await createGroup(db, { name: 'Par' });
    const ana = await addParticipant(db, adminToken, 'Ana');
    const beto = await addParticipant(db, adminToken, 'Beto');
    const groupId = await groupIdOf(adminToken);
    const first = await insertExclusion(db, {
      groupId,
      participantAId: ana.id,
      participantBId: beto.id,
    });
    const second = await insertExclusion(db, {
      groupId,
      participantAId: beto.id,
      participantBId: ana.id,
    });
    expect(first).toBeDefined();
    expect(second).toBeUndefined();
  });
});

async function groupIdOf(adminToken: string): Promise<string> {
  const { requireAdminGroup } = await import('./group-access');
  return (await requireAdminGroup(db, adminToken)).id;
}

async function fillExclusions(adminToken: string, ids: string[]): Promise<number> {
  const groupId = await groupIdOf(adminToken);
  let total = 0;
  for (let first = 0; first < ids.length; first += 1) {
    for (let second = first + 1; second < ids.length; second += 1) {
      await insertExclusion(db, {
        groupId,
        participantAId: ids[first],
        participantBId: ids[second],
      });
      total += 1;
    }
  }
  return total;
}

describe('agregar varios nombres', () => {
  it('agrega los nuevos, salta repetidos y existentes, y es todo o nada con los topes', async () => {
    const { adminToken } = await createGroup(db, { name: 'Lista' });
    await addParticipant(db, adminToken, 'Ana');

    const result = await addParticipantsBulk(db, adminToken, [
      ' Beto ',
      'ana',
      '',
      'Carla',
      'BETO',
    ]);
    expect(result).toEqual({ added: ['Beto', 'Carla'], skipped: ['ana', 'BETO'] });

    await expect(addParticipantsBulk(db, adminToken, ['x'.repeat(61)])).rejects.toMatchObject({
      code: ErrorCode.VALIDATION,
    });

    const many = Array.from({ length: GROUP_MAX_PARTICIPANTS }, (_, index) => `Nuevo ${index}`);
    await expectCode(addParticipantsBulk(db, adminToken, many), ErrorCode.GROUP_LIMIT_REACHED);
    expect((await addParticipantsBulk(db, adminToken, ['Diego'])).added).toEqual(['Diego']);
  });
});
