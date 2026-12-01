'use client';

import { useEffect } from 'react';
import { useGroupQuery } from '@/shared/api/querys/groups/group-query';
import { isNotFoundError } from '@/shared/errors/is-not-found-error';
import { saveMyGroup } from '@/shared/storage/my-groups-storage';

export function useGroupView(slug: string) {
  const query = useGroupQuery(slug);
  const isNotFound = isNotFoundError(query.error);
  const groupName = query.data?.name;
  const hasClaimedName = Boolean(query.data?.me);

  useEffect(() => {
    if (groupName && hasClaimedName) saveMyGroup({ slug, name: groupName });
  }, [slug, groupName, hasClaimedName]);

  return {
    group: query.data ?? null,
    isLoading: query.isLoading,
    isNotFound,
    isError: query.isError && !isNotFound,
    refetch: query.refetch,
  };
}
