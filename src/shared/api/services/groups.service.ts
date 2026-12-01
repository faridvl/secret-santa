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
  WishlistDeadlinePayload,
} from '@/types/groups/group.types';
import { listExclusions } from '../repositories/exclusions.repo';
import {
  clearGroupDrawnQuery,
  findGroupBySlug,
  insertGroup,
  markGroupDrawnQuery,
  updateGroup,
  updateGroupWishlistDeadline,
  type GroupRow,
} from '../repositories/groups.repo';
import {
  clearReceiversQuery,
  clearUndrawnReceiversQuery,
  findParticipantByClaimHash,
  findParticipantInGroup,
  listFreeParticipants,
  listParticipantIds,
  listParticipantsForAdmin,
  setReceiverQuery,
} from '../repositories/participants.repo';
import { requireAdminGroup, requireGroupBySlug, requireNotDrawn } from './group-access';
import { resolveClaimHash } from './recovery.service';

const MAX_SLUG_ATTEMPTS = 5;

function toIsoOrNull(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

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
  const claimHash = claimToken ? await resolveClaimHash(db, group.id, claimToken) : null;
  const mine = claimHash ? await findParticipantByClaimHash(db, group.id, claimHash) : undefined;

  let receiver: PublicGroup['receiver'] = null;
  if (mine?.receiverId && group.drawnAt) {
    const found = await findParticipantInGroup(db, group.id, mine.receiverId);
    if (found) receiver = { name: found.name, wishlist: found.wishlist };
  }

  return {
    name: group.name,
    budgetAmount: group.budgetAmount,
    exchangeDate: group.exchangeDate,
    wishlistDeadline: toIsoOrNull(group.wishlistDeadline),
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
    drawnAt: toIsoOrNull(group.drawnAt),
    wishlistDeadline: toIsoOrNull(group.wishlistDeadline),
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

/** Sin `requireNotDrawn`: la fecha límite se puede mover en cualquier momento, también tras el sorteo. */
export async function updateWishlistDeadline(
  db: Database,
  token: string,
  payload: WishlistDeadlinePayload,
): Promise<AdminGroup> {
  const group = await requireAdminGroup(db, token);
  await updateGroupWishlistDeadline(
    db,
    group.id,
    payload.wishlistDeadline === null ? null : new Date(payload.wishlistDeadline),
  );
  return getAdminGroup(db, token);
}

/** Ganchos para las pruebas: permiten simular un cambio entre la lectura y la escritura. */
export interface DrawHooks {
  beforeWrite?: () => Promise<void>;
}

export async function drawGroup(
  db: Database,
  token: string,
  hooks: DrawHooks = {},
): Promise<DrawState> {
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
  await hooks.beforeWrite?.();

  // Ordenadas por id: dos sorteos a la vez toman los bloqueos en el mismo orden (sin deadlocks).
  const orderedAssignments = [...assignments].sort(([firstId], [secondId]) =>
    firstId < secondId ? -1 : firstId > secondId ? 1 : 0,
  );
  const [firstWrite, ...otherWrites] = orderedAssignments.map(([giverId, receiverId]) =>
    setReceiverQuery(db, group.id, giverId, receiverId),
  );
  const results = await runBatch(db, [
    firstWrite,
    ...otherWrites,
    markGroupDrawnQuery(db, group.id, orderedAssignments.length),
  ]);
  const marked = results[results.length - 1];
  if (!Array.isArray(marked) || marked.length === 0) {
    await throwDrawNotApplied(db, group.slug, group.id);
  }

  const drawn = await findGroupBySlug(db, group.slug);
  return toDrawState(drawn ?? group);
}

/** El sorteo no se marcó: gana otro sorteo, o los participantes cambiaron y se limpia lo escrito. */
async function throwDrawNotApplied(db: Database, slug: string, groupId: string): Promise<never> {
  const t = getT();
  const current = await findGroupBySlug(db, slug);
  if (current?.drawnAt) {
    throw new AppError(ErrorCode.GROUP_ALREADY_DRAWN, t(TEXT.GROUPS.ERRORS.GROUP_ALREADY_DRAWN));
  }
  await clearUndrawnReceiversQuery(db, groupId);
  throw new AppError(ErrorCode.DRAW_CONFLICT, t(TEXT.GROUPS.ERRORS.DRAW_CONFLICT));
}

export async function undoDrawGroup(db: Database, token: string): Promise<DrawState> {
  const group = await requireAdminGroup(db, token);
  if (!group.drawnAt) {
    throw new AppError(ErrorCode.GROUP_NOT_DRAWN, getT()(TEXT.GROUPS.ERRORS.GROUP_NOT_DRAWN));
  }
  await runBatch(db, [clearReceiversQuery(db, group.id), clearGroupDrawnQuery(db, group.id)]);
  return { drawnAt: null };
}
