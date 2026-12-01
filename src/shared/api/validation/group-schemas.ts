import { z } from 'zod';
import { AppError, ErrorCode } from '@/shared/errors/app-error';
import { getT } from '@/shared/i18n/server';
import { TEXT } from '@/static/texts/i18n';
import {
  BUDGET_MAX_AMOUNT,
  GROUP_MAX_PARTICIPANTS,
  GROUP_NAME_MAX_LENGTH,
  PARTICIPANT_NAME_MAX_LENGTH,
  WISHLIST_MAX_LENGTH,
} from '@/shared/constants/group-limits';

export { GROUP_NAME_MAX_LENGTH, PARTICIPANT_NAME_MAX_LENGTH, WISHLIST_MAX_LENGTH };

function requiredText(maxLength: number) {
  const t = getT();
  return z
    .string(t(TEXT.GENERAL.VALIDATION.REQUIRED))
    .trim()
    .min(1, t(TEXT.GENERAL.VALIDATION.REQUIRED))
    .max(maxLength, t(TEXT.GENERAL.VALIDATION.MAX_LENGTH, { max: maxLength }));
}

function optionalBudget() {
  const t = getT();
  return z
    .number(t(TEXT.GROUPS.VALIDATION.BUDGET_INVALID))
    .int(t(TEXT.GROUPS.VALIDATION.BUDGET_INVALID))
    .positive(t(TEXT.GROUPS.VALIDATION.BUDGET_INVALID))
    .max(BUDGET_MAX_AMOUNT, t(TEXT.GROUPS.VALIDATION.BUDGET_INVALID))
    .nullish();
}

function optionalDate() {
  return z.iso.date(getT()(TEXT.GROUPS.VALIDATION.DATE_INVALID)).nullish();
}

export function buildCreateGroupSchema() {
  return z.object({
    name: requiredText(GROUP_NAME_MAX_LENGTH),
    budgetAmount: optionalBudget(),
    exchangeDate: optionalDate(),
  });
}

export function buildUpdateGroupSchema() {
  return z.object({
    name: requiredText(GROUP_NAME_MAX_LENGTH).optional(),
    budgetAmount: optionalBudget(),
    exchangeDate: optionalDate(),
  });
}

export function buildWishlistDeadlineSchema() {
  return z.object({
    wishlistDeadline: z.iso
      .datetime({ offset: true, message: getT()(TEXT.GROUPS.VALIDATION.DEADLINE_INVALID) })
      .nullable(),
  });
}

export function buildParticipantSchema() {
  return z.object({ name: requiredText(PARTICIPANT_NAME_MAX_LENGTH) });
}

export function buildBulkParticipantsSchema() {
  const t = getT();
  return z.object({
    names: z
      .array(z.string(t(TEXT.GENERAL.VALIDATION.INVALID)), t(TEXT.GENERAL.VALIDATION.INVALID))
      .max(
        GROUP_MAX_PARTICIPANTS,
        t(TEXT.GROUPS.ERRORS.PARTICIPANTS_LIMIT_REACHED, { max: GROUP_MAX_PARTICIPANTS }),
      ),
  });
}

export function buildWishlistSchema() {
  const t = getT();
  return z.object({
    wishlist: z
      .string(t(TEXT.GENERAL.VALIDATION.INVALID))
      .trim()
      .max(
        WISHLIST_MAX_LENGTH,
        t(TEXT.GENERAL.VALIDATION.MAX_LENGTH, { max: WISHLIST_MAX_LENGTH }),
      ),
  });
}

/** Un id inválido es "no existe" (404), no un 500 por un uuid mal formado en la consulta. */
export function parseUuidOrNotFound(value: string, notFoundMessage: string): string {
  const parsed = z.uuid().safeParse(value);
  if (!parsed.success) throw new AppError(ErrorCode.NOT_FOUND, notFoundMessage);
  return parsed.data;
}

export function buildUuidField() {
  return z.uuid(getT()(TEXT.GENERAL.VALIDATION.INVALID));
}

export function buildClaimSchema() {
  return z.object({ participantId: buildUuidField() });
}

export function buildExclusionSchema() {
  return z.object({
    participantAId: buildUuidField(),
    participantBId: buildUuidField(),
  });
}
