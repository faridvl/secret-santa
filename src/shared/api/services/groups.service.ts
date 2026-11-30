import type { Database } from '@/db/client';
import { runBatch } from '@/db/batch';
import { AppError, ErrorCode } from '@/shared/errors/app-error';
import { getT } from '@/shared/i18n/server';
import { drawAssignments } from '@/shared/draw/draw-assignments';
import { generateSlug, generateToken, hashToken } from '@/shared/utils/token';
import { TEXT } from '@/static/texts/i18n';
import type {
  AdminGroup,
  CreateGroupPayload,
  CreatedGroup,
  DrawState,
  PublicGroup,
  UpdateGroupPayload,
} from '@/types/groups/group.types';
import { listExclusions } from '../repositories/exclusions.repo';
import {
  clearGroupDrawnQuery,
  findGroupBySlug,
  insertGroup,
  markGroupDrawnQuery,
  updateGroup,
  type GroupRow,
} from '../repositories/groups.repo';
import {
  clearReceiversQuery,
  findParticipantByClaimHash,
  findParticipantInGroup,
  listFreeParticipants,
  listParticipantIds,
  listParticipantsForAdmin,
  setReceiverQuery,
} from '../repositories/participants.repo';
import { requireAdminGroup, requireGroupBySlug, requireNotDrawn } from './group-access';

const MAX_SLUG_ATTEMPTS = 5;

function toDrawState(group: GroupRow): DrawState {
  return { drawnAt: group.drawnAt ? group.drawnAt.toISOString() : null };
}

export async function createGroup(
  db: Database,
  payload: CreateGroupPayload,
): Promise<CreatedGroup> {
  const adminToken = generateToken();
  const adminTokenHash = hashToken(adminToken);
  for (let attempt = 0; attempt < MAX_SLUG_ATTEMPTS; attempt++) {
    const slug = generateSlug();
    const inserted = await insertGroup(db, {
      slug,
      name: payload.name,
      adminTokenHash,
      budgetAmount: payload.budgetAmount ?? null,
      exchangeDate: payload.exchangeDate ?? null,
    });
    if (inserted) return { slug, adminToken };
  }
  throw new AppError(ErrorCode.INTERNAL, getT()(TEXT.GENERAL.ERRORS.UNEXPECTED));
}

/** `claimToken` es el valor de la cookie `ss_{slug}`; sin ella (o inválida) no hay `me` ni `receiver`. */
export async function getPublicGroup(
  db: Database,
  slug: string,
  claimToken: string | null,
): Promise<PublicGroup> {
  const group = await requireGroupBySlug(db, slug);
  const freeParticipants = await listFreeParticipants(db, group.id);
  const mine = claimToken
    ? await findParticipantByClaimHash(db, group.id, hashToken(claimToken))
    : undefined;

  let receiver: PublicGroup['receiver'] = null;
  if (mine?.receiverId && group.drawnAt) {
    const found = await findParticipantInGroup(db, group.id, mine.receiverId);
    if (found) receiver = { name: found.name, wishlist: found.wishlist };
  }

  return {
    name: group.name,
    budgetAmount: group.budgetAmount,
    exchangeDate: group.exchangeDate,
    isDrawn: group.drawnAt !== null,
    freeParticipants,
    me: mine ? { id: mine.id, name: mine.name, wishlist: mine.wishlist } : null,
    receiver,
  };
}

export async function getAdminGroup(db: Database, token: string): Promise<AdminGroup> {
  const group = await requireAdminGroup(db, token);
  const [participants, exclusions] = await Promise.all([
    listParticipantsForAdmin(db, group.id),
    listExclusions(db, group.id),
  ]);
  return {
    slug: group.slug,
    name: group.name,
    budgetAmount: group.budgetAmount,
    exchangeDate: group.exchangeDate,
    drawnAt: group.drawnAt ? group.drawnAt.toISOString() : null,
    participants,
    exclusions,
  };
}

export async function updateAdminGroup(
  db: Database,
  token: string,
  payload: UpdateGroupPayload,
): Promise<AdminGroup> {
  const group = await requireAdminGroup(db, token);
  await updateGroup(db, group.id, {
    ...(payload.name !== undefined && { name: payload.name }),
    ...(payload.budgetAmount !== undefined && { budgetAmount: payload.budgetAmount }),
    ...(payload.exchangeDate !== undefined && { exchangeDate: payload.exchangeDate }),
  });
  return getAdminGroup(db, token);
}

export async function drawGroup(db: Database, token: string): Promise<DrawState> {
  const group = await requireAdminGroup(db, token);
  requireNotDrawn(group);

  const [participantRows, exclusionRows] = await Promise.all([
    listParticipantIds(db, group.id),
    listExclusions(db, group.id),
  ]);
  const assignments = drawAssignments(
    participantRows.map(({ id }) => id),
    exclusionRows.map(({ participantAId, participantBId }) => ({
      a: participantAId,
      b: participantBId,
    })),
  );

  const [firstWrite, ...otherWrites] = [...assignments].map(([giverId, receiverId]) =>
    setReceiverQuery(db, group.id, giverId, receiverId),
  );
  await runBatch(db, [firstWrite, ...otherWrites, markGroupDrawnQuery(db, group.id)]);

  const drawn = await findGroupBySlug(db, group.slug);
  return toDrawState(drawn ?? group);
}

export async function undoDrawGroup(db: Database, token: string): Promise<DrawState> {
  const group = await requireAdminGroup(db, token);
  if (!group.drawnAt) {
    throw new AppError(ErrorCode.GROUP_NOT_DRAWN, getT()(TEXT.GROUPS.ERRORS.GROUP_NOT_DRAWN));
  }
  await runBatch(db, [clearReceiversQuery(db, group.id), clearGroupDrawnQuery(db, group.id)]);
  return { drawnAt: null };
}
