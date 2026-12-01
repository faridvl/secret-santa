import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { nanoid } from 'nanoid';

const TOKEN_LENGTH = 24;
const SLUG_LENGTH = 10;

export function generateToken(): string {
  return nanoid(TOKEN_LENGTH);
}

export function generateSlug(): string {
  return nanoid(SLUG_LENGTH);
}

/** Lo único del token que se guarda en la base. */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

const RECOVERY_PREFIX = 'r';
const RECOVERY_SEPARATOR = '.';
const UUID_PATTERN = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
const RECOVERY_KEY_PATTERN = new RegExp(`^r\\.(${UUID_PATTERN})\\.([A-Za-z0-9_-]{43})$`, 'i');

function signRecovery(adminTokenHash: string, participantId: string, claimTokenHash: string) {
  return createHmac('sha256', adminTokenHash)
    .update(`${participantId}${RECOVERY_SEPARATOR}${claimTokenHash}`)
    .digest();
}

/** Los tokens de nanoid no llevan puntos: una llave de recuperación nunca se confunde con uno. */
export function isRecoveryKey(value: string): boolean {
  return RECOVERY_KEY_PATTERN.test(value);
}

/**
 * Llave sin estado que devuelve su lugar a una persona. Muere sola si cambia su hash de reclamo
 * (liberar el nombre o volver a elegirlo) y solo el servidor puede fabricarla.
 */
export function buildRecoveryKey(
  adminTokenHash: string,
  participantId: string,
  claimTokenHash: string,
): string {
  const signature = signRecovery(adminTokenHash, participantId, claimTokenHash).toString(
    'base64url',
  );
  return [RECOVERY_PREFIX, participantId, signature].join(RECOVERY_SEPARATOR);
}

/** Id de la persona que dice la llave; todavía no prueba nada hasta verificar la firma. */
export function readRecoveryKeyParticipantId(key: string): string | null {
  return RECOVERY_KEY_PATTERN.exec(key)?.[1] ?? null;
}

export function verifyRecoveryKey(
  key: string,
  adminTokenHash: string,
  participantId: string,
  claimTokenHash: string,
): boolean {
  const match = RECOVERY_KEY_PATTERN.exec(key);
  if (!match || match[1] !== participantId) return false;
  const given = Buffer.from(match[2], 'base64url');
  const expected = signRecovery(adminTokenHash, participantId, claimTokenHash);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
