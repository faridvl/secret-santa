import type { TFunction } from 'i18next';
import { z } from 'zod';
import {
  BUDGET_MAX_AMOUNT,
  GROUP_NAME_MAX_LENGTH,
  PARTICIPANT_NAME_MAX_LENGTH,
  WISHLIST_MAX_LENGTH,
} from '@/shared/constants/group-limits';
import { costaRicaInputToIso } from '@/shared/utils/costa-rica-time';
import { TEXT } from '@/static/texts/i18n';

const DIGITS_ONLY = /^\d+$/;

function requiredText(t: TFunction, maxLength: number, requiredMessage?: string) {
  return z
    .string()
    .trim()
    .min(1, requiredMessage ?? t(TEXT.GENERAL.VALIDATION.REQUIRED))
    .max(maxLength, t(TEXT.GENERAL.VALIDATION.MAX_LENGTH, { max: maxLength }));
}

/** Los campos de formulario son texto; el presupuesto vacío significa "sin presupuesto". */
export function buildGroupFormSchema(t: TFunction) {
  return z.object({
    name: requiredText(t, GROUP_NAME_MAX_LENGTH),
    budget: z
      .string()
      .trim()
      .refine(
        (value) =>
          value === '' ||
          (DIGITS_ONLY.test(value) && Number(value) > 0 && Number(value) <= BUDGET_MAX_AMOUNT),
        t(TEXT.GROUPS.VALIDATION.BUDGET_INVALID),
      ),
    exchangeDate: z
      .string()
      .refine((value) => value === '' || z.iso.date().safeParse(value).success, {
        message: t(TEXT.GROUPS.VALIDATION.DATE_INVALID),
      }),
  });
}

export type GroupFormValues = z.infer<ReturnType<typeof buildGroupFormSchema>>;

export function buildWishlistDeadlineFormSchema(t: TFunction) {
  return z.object({
    deadline: z
      .string()
      .min(1, t(TEXT.ADMIN.DEADLINE.REQUIRED))
      .refine((value) => costaRicaInputToIso(value) !== null, {
        message: t(TEXT.GROUPS.VALIDATION.DEADLINE_INVALID),
      }),
  });
}

export type WishlistDeadlineFormValues = z.infer<
  ReturnType<typeof buildWishlistDeadlineFormSchema>
>;

export function toWishlistDeadlinePayload(values: WishlistDeadlineFormValues): string | null {
  return costaRicaInputToIso(values.deadline);
}

export function buildParticipantFormSchema(t: TFunction) {
  return z.object({
    name: requiredText(t, PARTICIPANT_NAME_MAX_LENGTH, t(TEXT.ADMIN.PARTICIPANTS.NAME_REQUIRED)),
  });
}

export type ParticipantFormValues = z.infer<ReturnType<typeof buildParticipantFormSchema>>;

export function buildExclusionFormSchema(t: TFunction) {
  return z
    .object({
      participantAId: z.string().min(1, t(TEXT.GENERAL.VALIDATION.REQUIRED)),
      participantBId: z.string().min(1, t(TEXT.GENERAL.VALIDATION.REQUIRED)),
    })
    .refine((values) => values.participantAId !== values.participantBId, {
      message: t(TEXT.GROUPS.ERRORS.SAME_PARTICIPANT),
      path: ['participantBId'],
    });
}

export type ExclusionFormValues = z.infer<ReturnType<typeof buildExclusionFormSchema>>;

export function buildWishlistFormSchema(t: TFunction) {
  return z.object({
    wishlist: z
      .string()
      .max(
        WISHLIST_MAX_LENGTH,
        t(TEXT.GENERAL.VALIDATION.MAX_LENGTH, { max: WISHLIST_MAX_LENGTH }),
      ),
  });
}

export type WishlistFormValues = z.infer<ReturnType<typeof buildWishlistFormSchema>>;

export interface GroupPayloadFields {
  name: string;
  budgetAmount: number | null;
  exchangeDate: string | null;
}

export function toGroupPayload(values: GroupFormValues): GroupPayloadFields {
  return {
    name: values.name,
    budgetAmount: values.budget === '' ? null : Number(values.budget),
    exchangeDate: values.exchangeDate === '' ? null : values.exchangeDate,
  };
}
