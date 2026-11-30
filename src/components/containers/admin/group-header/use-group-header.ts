'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useUpdateGroupMutation } from '@/shared/api/mutations/groups/admin-group-mutations';
import { getErrorMessage } from '@/shared/errors/client-error-message';
import {
  buildGroupFormSchema,
  toGroupPayload,
  type GroupFormValues,
} from '@/shared/forms/group-form-schemas';
import { formatCurrency } from '@/shared/format/format-currency';
import { formatShortDate } from '@/shared/format/format-short-date';
import { TEXT } from '@/static/texts/i18n';
import type { AdminGroup } from '@/types/groups/group.types';

function toFormValues(group: AdminGroup): GroupFormValues {
  return {
    name: group.name,
    budget: group.budgetAmount === null ? '' : String(group.budgetAmount),
    exchangeDate: group.exchangeDate ?? '',
  };
}

const SUMMARY_SEPARATOR = ' · ';

export function useGroupHeader(token: string, group: AdminGroup) {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const updateGroupMutation = useUpdateGroupMutation(token, group.slug);

  const form = useForm<GroupFormValues>({
    resolver: zodResolver(buildGroupFormSchema(t)),
    defaultValues: toFormValues(group),
  });

  const startEditing = () => {
    form.reset(toFormValues(group));
    setIsEditing(true);
  };

  const submit = form.handleSubmit(async (values) => {
    try {
      await updateGroupMutation.mutateAsync(toGroupPayload(values));
      toast.success(t(TEXT.ADMIN.EDIT.SUCCESS));
      setIsEditing(false);
    } catch (error) {
      toast.error(getErrorMessage(error, t));
    }
  });

  const summary = [
    group.budgetAmount === null ? null : formatCurrency(group.budgetAmount),
    group.exchangeDate === null ? null : formatShortDate(group.exchangeDate, { withYear: false }),
    t(TEXT.ADMIN.HEADER.PARTICIPANTS, { count: group.participants.length }),
  ]
    .filter((part): part is string => part !== null)
    .join(SUMMARY_SEPARATOR);

  return {
    form,
    submit,
    summary,
    isEditing,
    startEditing,
    stopEditing: () => setIsEditing(false),
    isLoading: updateGroupMutation.isPending,
  };
}
