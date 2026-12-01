import type { Database } from '@/db/client';
import { AppError, ErrorCode } from '@/shared/errors/app-error';
import { getT } from '@/shared/i18n/server';
import { generateToken, hashToken } from '@/shared/utils/token';
import { TEXT } from '@/static/texts/i18n';
import type { MyParticipant } from '@/types/groups/group.types';
import { parseUuidOrNotFound } from '../validation/group-schemas';
import {
  claimParticipant,
  findParticipantByClaimHash,
  findParticipantInGroup,
  updateWishlistByClaimHash,
} from '../repositories/participants.repo';
import { requireGroupBySlug } from './group-access';
import { resolveClaimHash } from './recovery.service';

export interface ClaimResult {
  participant: MyParticipant;
  /** Valor de la cookie: se entrega una sola vez; en la base queda su SHA-256. */
  claimToken: string;
}

/**
 * `currentClaimToken` es la cookie que ya trae el dispositivo: si todavía es de alguien del
 * grupo, no puede reclamar un segundo nombre.
 */
export async function claimName(
  db: Database,
  slug: string,
  participantId: string,
  currentClaimToken: string | null,
): Promise<ClaimResult> {
  const t = getT();
  const group = await requireGroupBySlug(db, slug);
  const id = parseUuidOrNotFound(participantId, t(TEXT.GROUPS.ERRORS.PARTICIPANT_NOT_FOUND));

  if (currentClaimToken) {
    const currentHash = await resolveClaimHash(db, group.id, currentClaimToken);
    const already = currentHash
      ? await findParticipantByClaimHash(db, group.id, currentHash)
      : undefined;
    if (already) {
      throw new AppError(
        ErrorCode.DEVICE_ALREADY_CLAIMED,
        t(TEXT.GROUPS.ERRORS.DEVICE_ALREADY_CLAIMED),
      );
    }
  }

  const claimToken = generateToken();
  const won = await claimParticipant(db, group.id, id, hashToken(claimToken));
  if (!won) {
    const exists = await findParticipantInGroup(db, group.id, id);
    if (!exists) {
      throw new AppError(ErrorCode.NOT_FOUND, t(TEXT.GROUPS.ERRORS.PARTICIPANT_NOT_FOUND));
    }
    throw new AppError(ErrorCode.NAME_ALREADY_CLAIMED, t(TEXT.GROUPS.ERRORS.NAME_ALREADY_CLAIMED));
  }

  const participant = await findParticipantInGroup(db, group.id, id);
  if (!participant) {
    throw new AppError(ErrorCode.NOT_FOUND, t(TEXT.GROUPS.ERRORS.PARTICIPANT_NOT_FOUND));
  }
  return { participant, claimToken };
}

export async function updateMyWishlist(
  db: Database,
  slug: string,
  claimToken: string | null,
  wishlist: string,
  now: Date = new Date(),
): Promise<{ wishlist: string }> {
  const group = await requireGroupBySlug(db, slug);
  if (group.wishlistDeadline && now.getTime() >= group.wishlistDeadline.getTime()) {
    throw new AppError(
      ErrorCode.WISHLIST_DEADLINE_PASSED,
      getT()(TEXT.GROUPS.ERRORS.WISHLIST_DEADLINE_PASSED),
    );
  }
  const claimHash = claimToken ? await resolveClaimHash(db, group.id, claimToken) : null;
  const updated = claimHash
    ? await updateWishlistByClaimHash(db, group.id, claimHash, wishlist)
    : false;
  if (!updated) {
    throw new AppError(ErrorCode.UNAUTHORIZED, getT()(TEXT.GROUPS.ERRORS.CLAIM_REQUIRED));
  }
  return { wishlist };
}
