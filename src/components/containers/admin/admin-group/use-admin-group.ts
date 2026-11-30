'use client';

import { useParticipantQueue } from '@/components/containers/admin/participants-section/use-participant-queue';
import { useAdminGroupQuery } from '@/shared/api/querys/groups/admin-group-query';
import { isNotFoundError } from '@/shared/errors/is-not-found-error';

export function useAdminGroup(token: string) {
  const query = useAdminGroupQuery(token);
  const isNotFound = isNotFoundError(query.error);
  const participantQueue = useParticipantQueue(token, query.data?.slug);

  return {
    group: query.data ?? null,
    isLoading: query.isLoading,
    isNotFound,
    isError: query.isError && !isNotFound,
    refetch: query.refetch,
    participantQueue,
  };
}
