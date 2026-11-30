'use client';

import { useEffect } from 'react';
import { useParticipantQueue } from '@/components/containers/admin/participants-section/use-participant-queue';
import { useAdminGroupQuery } from '@/shared/api/querys/groups/admin-group-query';
import { isNotFoundError } from '@/shared/errors/is-not-found-error';
import { forgetMyGroup, saveMyGroup } from '@/shared/storage/my-groups-storage';

export function useAdminGroup(token: string) {
  const query = useAdminGroupQuery(token);
  const isNotFound = isNotFoundError(query.error);
  const participantQueue = useParticipantQueue(token, query.data?.slug);
  const slug = query.data?.slug;
  const name = query.data?.name;

  useEffect(() => {
    if (slug && name) saveMyGroup({ token, slug, name });
  }, [token, slug, name]);

  useEffect(() => {
    if (isNotFound) forgetMyGroup(token);
  }, [token, isNotFound]);

  return {
    group: query.data ?? null,
    isLoading: query.isLoading,
    isNotFound,
    isError: query.isError && !isNotFound,
    refetch: query.refetch,
    participantQueue,
  };
}
