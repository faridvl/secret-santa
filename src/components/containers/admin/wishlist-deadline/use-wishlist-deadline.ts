'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useUpdateWishlistDeadlineMutation } from '@/shared/api/mutations/groups/admin-group-mutations';
import { getErrorMessage } from '@/shared/errors/client-error-message';
import {
  buildWishlistDeadlineFormSchema,
  toWishlistDeadlinePayload,
  type WishlistDeadlineFormValues,
} from '@/shared/forms/group-form-schemas';
import { useNow } from '@/shared/hooks/use-now';
import { formatCostaRicaDateTime, isoToCostaRicaInput } from '@/shared/utils/costa-rica-time';
import { TEXT } from '@/static/texts/i18n';
import type { AdminGroup } from '@/types/groups/group.types';

function toFormValues(group: AdminGroup): WishlistDeadlineFormValues {
  return {
    deadline: group.wishlistDeadline === null ? '' : isoToCostaRicaInput(group.wishlistDeadline),
  };
}

export function useWishlistDeadline(token: string, group: AdminGroup) {
  const { t } = useTranslation();
  const now = useNow();
  const mutation = useUpdateWishlistDeadlineMutation(token, group.slug);

  const form = useForm<WishlistDeadlineFormValues>({
    resolver: zodResolver(buildWishlistDeadlineFormSchema(t)),
    defaultValues: toFormValues(group),
  });

  const save = async (wishlistDeadline: string | null, successMessage: string) => {
    try {
      const updated = await mutation.mutateAsync({ wishlistDeadline });
      form.reset(toFormValues(updated));
      toast.success(successMessage);
    } catch (error) {
      toast.error(getErrorMessage(error, t));
    }
  };

  const submit = form.handleSubmit((values) =>
    save(toWishlistDeadlinePayload(values), t(TEXT.ADMIN.DEADLINE.SAVED)),
  );

  const remove = () => save(null, t(TEXT.ADMIN.DEADLINE.REMOVED));

  const status = (() => {
    if (group.wishlistDeadline === null) return t(TEXT.ADMIN.DEADLINE.NONE);
    const date = formatCostaRicaDateTime(group.wishlistDeadline);
    const isExpired = now >= new Date(group.wishlistDeadline).getTime();
    return t(isExpired ? TEXT.ADMIN.DEADLINE.EXPIRED : TEXT.ADMIN.DEADLINE.CURRENT, { date });
  })();

  return {
    form,
    submit,
    remove,
    status,
    hasDeadline: group.wishlistDeadline !== null,
    isLoading: mutation.isPending,
  };
}
