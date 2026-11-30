import type { Database } from '@/db/client';
import { AppError, ErrorCode } from '@/shared/errors/app-error';
import { getT } from '@/shared/i18n/server';
import { GROUP_MAX_EXCLUSIONS, GROUP_MAX_PARTICIPANTS } from '@/shared/constants/group-limits';
import { normalizeName } from '@/shared/utils/normalize-name';
import { TEXT } from '@/static/texts/i18n';
import type { AdminExclusion, AdminParticipant } from '@/types/groups/group.types';
import {
  countExclusionsInGroup,
  countParticipantsInGroup,
  deleteExclusion,
  exclusionExists,
  insertExclusion,
} from '../repositories/exclusions.repo';
import {
  countParticipants,
  deleteParticipant,
  insertParticipant,
  releaseParticipant,
} from '../repositories/participants.repo';
import { parseUuidOrNotFound } from '../validation/group-schemas';
import { requireAdminGroup, requireNotDrawn } from './group-access';

const PAIR_SIZE = 2;

function participantNotFound(): AppError {
  return new AppError(ErrorCode.NOT_FOUND, getT()(TEXT.GROUPS.ERRORS.PARTICIPANT_NOT_FOUND));
}

export async function addParticipant(
  db: Database,
  token: string,
  name: string,
): Promise<AdminParticipant> {
  const group = await requireAdminGroup(db, token);
  requireNotDrawn(group);
  if ((await countParticipants(db, group.id)) >= GROUP_MAX_PARTICIPANTS) {
    throw new AppError(
      ErrorCode.GROUP_LIMIT_REACHED,
      getT()(TEXT.GROUPS.ERRORS.PARTICIPANTS_LIMIT_REACHED, { max: GROUP_MAX_PARTICIPANTS }),
    );
  }
  const inserted = await insertParticipant(db, {
    groupId: group.id,
    name,
    nameKey: normalizeName(name),
  });
  if (!inserted) {
    throw new AppError(ErrorCode.DUPLICATE_NAME, getT()(TEXT.GROUPS.ERRORS.DUPLICATE_NAME));
  }
  return { id: inserted.id, name: inserted.name, claimed: false };
}

export async function removeParticipant(
  db: Database,
  token: string,
  participantId: string,
): Promise<void> {
  const group = await requireAdminGroup(db, token);
  const id = parseUuidOrNotFound(participantId, getT()(TEXT.GROUPS.ERRORS.PARTICIPANT_NOT_FOUND));
  requireNotDrawn(group);
  if (!(await deleteParticipant(db, group.id, id))) throw participantNotFound();
}

export async function releaseName(
  db: Database,
  token: string,
  participantId: string,
): Promise<void> {
  const group = await requireAdminGroup(db, token);
  const id = parseUuidOrNotFound(participantId, getT()(TEXT.GROUPS.ERRORS.PARTICIPANT_NOT_FOUND));
  requireNotDrawn(group);
  if (!(await releaseParticipant(db, group.id, id))) throw participantNotFound();
}

export async function addExclusion(
  db: Database,
  token: string,
  participantAId: string,
  participantBId: string,
): Promise<AdminExclusion> {
  const t = getT();
  const group = await requireAdminGroup(db, token);
  requireNotDrawn(group);
  if (participantAId === participantBId) {
    throw new AppError(ErrorCode.VALIDATION, t(TEXT.GROUPS.ERRORS.SAME_PARTICIPANT));
  }
  const found = await countParticipantsInGroup(db, group.id, [participantAId, participantBId]);
  if (found !== PAIR_SIZE) throw participantNotFound();
  const duplicate = () =>
    new AppError(ErrorCode.DUPLICATE_EXCLUSION, t(TEXT.GROUPS.ERRORS.DUPLICATE_EXCLUSION));
  if (await exclusionExists(db, group.id, participantAId, participantBId)) throw duplicate();
  if ((await countExclusionsInGroup(db, group.id)) >= GROUP_MAX_EXCLUSIONS) {
    throw new AppError(
      ErrorCode.GROUP_LIMIT_REACHED,
      t(TEXT.GROUPS.ERRORS.EXCLUSIONS_LIMIT_REACHED, { max: GROUP_MAX_EXCLUSIONS }),
    );
  }
  const inserted = await insertExclusion(db, { groupId: group.id, participantAId, participantBId });
  if (!inserted) throw duplicate();
  return inserted;
}

export async function removeExclusion(
  db: Database,
  token: string,
  exclusionId: string,
): Promise<void> {
  const t = getT();
  const group = await requireAdminGroup(db, token);
  const id = parseUuidOrNotFound(exclusionId, t(TEXT.GROUPS.ERRORS.EXCLUSION_NOT_FOUND));
  requireNotDrawn(group);
  if (!(await deleteExclusion(db, group.id, id))) {
    throw new AppError(ErrorCode.NOT_FOUND, t(TEXT.GROUPS.ERRORS.EXCLUSION_NOT_FOUND));
  }
}
