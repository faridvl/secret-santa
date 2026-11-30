import type { Database } from '@/db/client';
import { AppError, ErrorCode } from '@/shared/errors/app-error';
import { getT } from '@/shared/i18n/server';
import { normalizeName } from '@/shared/utils/normalize-name';
import { TEXT } from '@/static/texts/i18n';
import type { AdminExclusion, AdminParticipant } from '@/types/groups/group.types';
import {
  countParticipantsInGroup,
  deleteExclusion,
  exclusionExists,
  insertExclusion,
} from '../repositories/exclusions.repo';
import {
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
  if (await exclusionExists(db, group.id, participantAId, participantBId)) {
    throw new AppError(ErrorCode.DUPLICATE_EXCLUSION, t(TEXT.GROUPS.ERRORS.DUPLICATE_EXCLUSION));
  }
  return insertExclusion(db, { groupId: group.id, participantAId, participantBId });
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
