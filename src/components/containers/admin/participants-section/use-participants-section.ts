'use client';

import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  useAddParticipantsBulkMutation,
  useRecoveryLinkMutation,
  useReleaseParticipantMutation,
  useRemoveParticipantMutation,
} from '@/shared/api/mutations/groups/admin-group-mutations';
import { toAbsoluteLink } from '@/shared/navigation/absolute-link';
import { getErrorMessage } from '@/shared/errors/client-error-message';
import {
  buildParticipantFormSchema,
  type ParticipantFormValues,
} from '@/shared/forms/group-form-schemas';
import { parseNamesList } from '@/shared/utils/parse-names-list';
import { sortByName } from '@/shared/utils/sort-participants';
import { TEXT } from '@/static/texts/i18n';
import type { AdminGroup } from '@/types/groups/group.types';

type AdminParticipantItem = AdminGroup['participants'][number];

export enum RecoveryAction {
  COPY = 'copy',
  ENTER = 'enter',
}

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
  const [participantToRecover, setParticipantToRecover] = useState<AdminParticipantItem | null>(
    null,
  );
  const [recoveryAction, setRecoveryAction] = useState<RecoveryAction | null>(null);

  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState('');

  const bulkMutation = useAddParticipantsBulkMutation(token, group.slug);
  const releaseMutation = useReleaseParticipantMutation(token, group.slug);
  const removeMutation = useRemoveParticipantMutation(token, group.slug);
  const recoveryMutation = useRecoveryLinkMutation(token);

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

  const bulkNames = useMemo(() => parseNamesList(bulkText), [bulkText]);

  const closeBulk = () => {
    setIsBulkOpen(false);
    setBulkText('');
  };

  const submitBulk = async () => {
    if (bulkNames.length === 0) return;
    try {
      const { added, skipped } = await bulkMutation.mutateAsync({ names: bulkNames });
      toast.success(t(TEXT.ADMIN.PARTICIPANTS.BULK_ADDED, { count: added.length }));
      if (skipped.length > 0) {
        toast.info(t(TEXT.ADMIN.PARTICIPANTS.BULK_SKIPPED, { names: skipped.join(', ') }));
      }
      closeBulk();
    } catch (error) {
      toast.error(getErrorMessage(error, t));
    }
  };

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

  const closeRecovery = () => setParticipantToRecover(null);

  const requestRecoveryLink = async (participantId: string) => {
    const { path } = await recoveryMutation.mutateAsync(participantId);
    return toAbsoluteLink(path);
  };

  const copyRecoveryLink = async () => {
    if (!participantToRecover) return;
    const { id, name } = participantToRecover;
    setRecoveryAction(RecoveryAction.COPY);
    try {
      // Safari exige que la copia empiece dentro del toque: se entrega la promesa del link.
      if (typeof ClipboardItem !== 'undefined') {
        const blob = requestRecoveryLink(id).then(
          (link) => new Blob([link], { type: 'text/plain' }),
        );
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob })]);
      } else {
        await navigator.clipboard.writeText(await requestRecoveryLink(id));
      }
      toast.success(t(TEXT.ADMIN.PARTICIPANTS.RECOVER_COPIED, { name }));
      closeRecovery();
    } catch (error) {
      toast.error(getErrorMessage(error, t));
    } finally {
      setRecoveryAction(null);
    }
  };

  const enterAsParticipant = async () => {
    if (!participantToRecover) return;
    setRecoveryAction(RecoveryAction.ENTER);
    try {
      window.location.assign(await requestRecoveryLink(participantToRecover.id));
    } catch (error) {
      toast.error(getErrorMessage(error, t));
      setRecoveryAction(null);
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
    isBulkOpen,
    bulkText,
    bulkCount: bulkNames.length,
    isBulkSaving: bulkMutation.isPending,
    openBulk: () => setIsBulkOpen(true),
    closeBulk,
    changeBulkText: setBulkText,
    submitBulk,
    isLocked: group.drawnAt !== null,
    participantToRelease,
    participantToRemove,
    askRelease: setParticipantToRelease,
    askRemove: setParticipantToRemove,
    participantToRecover,
    recoveryAction,
    askRecover: setParticipantToRecover,
    closeRecovery,
    copyRecoveryLink,
    enterAsParticipant,
    cancelRelease: () => setParticipantToRelease(null),
    cancelRemove: () => setParticipantToRemove(null),
    confirmRelease,
    confirmRemove,
    isReleasing: releaseMutation.isPending,
    isRemoving: removeMutation.isPending,
  };
}
