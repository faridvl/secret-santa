import type { Database } from '@/db/client';
import { AppError, ErrorCode } from '@/shared/errors/app-error';
import { getT } from '@/shared/i18n/server';
import {
  buildRecoveryKey,
  hashToken,
  isRecoveryKey,
  readRecoveryKeyParticipantId,
  verifyRecoveryKey,
} from '@/shared/utils/token';
import { TEXT } from '@/static/texts/i18n';
import { findRecoveryMaterial } from '../repositories/participants.repo';
import { parseUuidOrNotFound } from '../validation/group-schemas';
import { requireAdminGroup, requireGroupBySlug } from './group-access';

export interface RecoveryLink {
  /** Ruta relativa: la pantalla arma la URL completa con su origin. */
  path: string;
}

/**
 * Hash de reclamo de quien dice ser el valor de la cookie. Un token normal se hashea como
 * siempre; una llave de recuperación solo vale si su firma es válida para ese grupo.
 */
export async function resolveClaimHash(
  db: Database,
  groupId: string,
  cookieValue: string,
): Promise<string | null> {
  if (!isRecoveryKey(cookieValue)) return hashToken(cookieValue);
  const participantId = readRecoveryKeyParticipantId(cookieValue);
  if (!participantId) return null;
  const material = await findRecoveryMaterial(db, groupId, participantId);
  if (!material?.claimTokenHash) return null;
  const valid = verifyRecoveryKey(
    cookieValue,
    material.adminTokenHash,
    participantId,
    material.claimTokenHash,
  );
  return valid ? material.claimTokenHash : null;
}

export async function createRecoveryLink(
  db: Database,
  token: string,
  participantId: string,
): Promise<RecoveryLink> {
  const t = getT();
  const group = await requireAdminGroup(db, token);
  const id = parseUuidOrNotFound(participantId, t(TEXT.GROUPS.ERRORS.PARTICIPANT_NOT_FOUND));
  const material = await findRecoveryMaterial(db, group.id, id);
  if (!material) {
    throw new AppError(ErrorCode.NOT_FOUND, t(TEXT.GROUPS.ERRORS.PARTICIPANT_NOT_FOUND));
  }
  if (!material.claimTokenHash) {
    throw new AppError(ErrorCode.CONFLICT, t(TEXT.GROUPS.ERRORS.RECOVERY_NOT_CLAIMED));
  }
  const key = buildRecoveryKey(material.adminTokenHash, id, material.claimTokenHash);
  return { path: `/g/${group.slug}/recuperar/${key}` };
}

/** Solo lectura: un rastreador de vista previa puede abrir el link sin efecto. */
export async function isRecoveryKeyValid(
  db: Database,
  slug: string,
  key: string,
): Promise<boolean> {
  if (!isRecoveryKey(key)) return false;
  const group = await requireGroupBySlug(db, slug).catch(() => null);
  if (!group) return false;
  return (await resolveClaimHash(db, group.id, key)) !== null;
}
