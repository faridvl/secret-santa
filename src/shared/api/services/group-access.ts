import type { Database } from '@/db/client';
import { AppError, ErrorCode } from '@/shared/errors/app-error';
import { getT } from '@/shared/i18n/server';
import { TEXT } from '@/static/texts/i18n';
import { hashToken } from '@/shared/utils/token';
import {
  findGroupByAdminTokenHash,
  findGroupBySlug,
  type GroupRow,
} from '../repositories/groups.repo';

function groupNotFound(): AppError {
  return new AppError(ErrorCode.NOT_FOUND, getT()(TEXT.GROUPS.ERRORS.GROUP_NOT_FOUND));
}

export async function requireGroupBySlug(db: Database, slug: string): Promise<GroupRow> {
  const group = await findGroupBySlug(db, slug);
  if (!group) throw groupNotFound();
  return group;
}

/** Token inválido y grupo inexistente dan la misma respuesta: no se revela cuál de los dos es. */
export async function requireAdminGroup(db: Database, token: string): Promise<GroupRow> {
  const group = await findGroupByAdminTokenHash(db, hashToken(token));
  if (!group) throw groupNotFound();
  return group;
}

export function requireNotDrawn(group: GroupRow): void {
  if (group.drawnAt) {
    throw new AppError(
      ErrorCode.GROUP_ALREADY_DRAWN,
      getT()(TEXT.GROUPS.ERRORS.GROUP_ALREADY_DRAWN),
    );
  }
}
