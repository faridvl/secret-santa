import { createHash } from 'node:crypto';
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
