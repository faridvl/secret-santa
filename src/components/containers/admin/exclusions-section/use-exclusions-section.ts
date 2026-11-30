'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  useAddExclusionMutation,
  useRemoveExclusionMutation,
} from '@/shared/api/mutations/groups/admin-group-mutations';
import { sortByName } from '@/shared/utils/sort-participants';
import { getErrorMessage } from '@/shared/errors/client-error-message';
import {
  buildExclusionFormSchema,
  type ExclusionFormValues,
} from '@/shared/forms/group-form-schemas';
import type { AdminGroup } from '@/types/groups/group.types';

const EMPTY_VALUES: ExclusionFormValues = { participantAId: '', participantBId: '' };

export function useExclusionsSection(token: string, group: AdminGroup) {
  const { t } = useTranslation();
  const [isAdding, setIsAdding] = useState(false);
  const addMutation = useAddExclusionMutation(token, group.slug);
  const removeMutation = useRemoveExclusionMutation(token, group.slug);

  const form = useForm<ExclusionFormValues>({
    resolver: zodResolver(buildExclusionFormSchema(t)),
    defaultValues: EMPTY_VALUES,
  });

  const nameOf = (participantId: string) =>
    group.participants.find((participant) => participant.id === participantId)?.name ?? '';

  const pairs = group.exclusions.map((exclusion) => ({
    id: exclusion.id,
    first: nameOf(exclusion.participantAId),
    second: nameOf(exclusion.participantBId),
  }));

  const openAdd = () => {
    form.reset(EMPTY_VALUES);
    setIsAdding(true);
  };

  const submit = form.handleSubmit(async (values) => {
    try {
      await addMutation.mutateAsync(values);
      setIsAdding(false);
    } catch (error) {
      toast.error(getErrorMessage(error, t));
    }
  });

  const removePair = async (exclusionId: string) => {
    try {
      await removeMutation.mutateAsync(exclusionId);
    } catch (error) {
      toast.error(getErrorMessage(error, t));
    }
  };

  return {
    form,
    participants: sortByName(group.participants),
    pairs,
    isAdding,
    openAdd,
    closeAdd: () => setIsAdding(false),
    submit,
    removePair,
    isSaving: addMutation.isPending,
    isRemoving: removeMutation.isPending,
    isLocked: group.drawnAt !== null,
  };
}
