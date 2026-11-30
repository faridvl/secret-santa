'use client';

import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  useReleaseParticipantMutation,
  useRemoveParticipantMutation,
} from '@/shared/api/mutations/groups/admin-group-mutations';
import { getErrorMessage } from '@/shared/errors/client-error-message';
import {
  buildParticipantFormSchema,
  type ParticipantFormValues,
} from '@/shared/forms/group-form-schemas';
import { sortByName } from '@/shared/utils/sort-participants';
import { TEXT } from '@/static/texts/i18n';
import type { AdminGroup } from '@/types/groups/group.types';

type AdminParticipantItem = AdminGroup['participants'][number];

export function useParticipantsSection(
  token: string,
  group: AdminGroup,
  enqueueParticipant: (name: string) => void,
) {
  const { t } = useTranslation();
  const [participantToRelease, setParticipantToRelease] = useState<AdminParticipantItem | null>(
    null,
  );
  const [participantToRemove, setParticipantToRemove] = useState<AdminParticipantItem | null>(null);

  const releaseMutation = useReleaseParticipantMutation(token, group.slug);
  const removeMutation = useRemoveParticipantMutation(token, group.slug);

  const form = useForm<ParticipantFormValues>({
    resolver: zodResolver(buildParticipantFormSchema(t)),
    defaultValues: { name: '' },
  });

  const nameValue = useWatch({ control: form.control, name: 'name' });
  const participants = useMemo(() => sortByName(group.participants), [group.participants]);
  // Se limpia en el acto y el input sigue editable: el nombre viaja por la cola.
  const addParticipant = form.handleSubmit((values) => {
    enqueueParticipant(values.name);
    form.reset({ name: '' });
    form.setFocus('name');
  });

  const confirmRelease = async () => {
    if (!participantToRelease) return;
    try {
      await releaseMutation.mutateAsync(participantToRelease.id);
      toast.success(t(TEXT.ADMIN.PARTICIPANTS.RELEASE_SUCCESS));
    } catch (error) {
      toast.error(getErrorMessage(error, t));
    } finally {
      setParticipantToRelease(null);
    }
  };

  const confirmRemove = async () => {
    if (!participantToRemove) return;
    try {
      await removeMutation.mutateAsync(participantToRemove.id);
    } catch (error) {
      toast.error(getErrorMessage(error, t));
    } finally {
      setParticipantToRemove(null);
    }
  };

  return {
    form,
    participants,
    addParticipant,
    isNameEmpty: nameValue.trim() === '',
    isLocked: group.drawnAt !== null,
    participantToRelease,
    participantToRemove,
    askRelease: setParticipantToRelease,
    askRemove: setParticipantToRemove,
    cancelRelease: () => setParticipantToRelease(null),
    cancelRemove: () => setParticipantToRemove(null),
    confirmRelease,
    confirmRemove,
    isReleasing: releaseMutation.isPending,
    isRemoving: removeMutation.isPending,
  };
}
