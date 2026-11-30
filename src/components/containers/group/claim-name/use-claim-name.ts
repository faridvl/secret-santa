'use client';

import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useClaimNameMutation } from '@/shared/api/mutations/groups/group-mutations';
import { getErrorMessage } from '@/shared/errors/client-error-message';
import { sortByName } from '@/shared/utils/sort-participants';
import type { FreeParticipant } from '@/types/groups/group.types';

export function useClaimName(slug: string, freeParticipants: FreeParticipant[]) {
  const { t } = useTranslation();
  const [selectedId, setSelectedId] = useState('');
  const [isConfirming, setIsConfirming] = useState(false);
  const claimMutation = useClaimNameMutation(slug);

  const sortedParticipants = useMemo(() => sortByName(freeParticipants), [freeParticipants]);
  const selectedParticipant = freeParticipants.find((participant) => participant.id === selectedId);

  const select = (participantId: string) => {
    setSelectedId(participantId);
    setIsConfirming(participantId !== '');
  };

  const cancel = () => {
    setIsConfirming(false);
    setSelectedId('');
  };

  const confirm = async () => {
    if (!selectedParticipant) return;
    try {
      await claimMutation.mutateAsync({ participantId: selectedParticipant.id });
    } catch (error) {
      toast.error(getErrorMessage(error, t));
      cancel();
    }
  };

  return {
    sortedParticipants,
    selectedId,
    selectedParticipant,
    isConfirming: isConfirming && selectedParticipant !== undefined,
    select,
    cancel,
    confirm,
    isLoading: claimMutation.isPending,
  };
}
