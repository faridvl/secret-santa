'use client';

import { useGroupQuery } from '@/shared/api/querys/groups/group-query';
import { isNotFoundError } from '@/shared/errors/is-not-found-error';

export function useGroupView(slug: string) {
  const query = useGroupQuery(slug);
  const isNotFound = isNotFoundError(query.error);

  return {
    group: query.data ?? null,
    isLoading: query.isLoading,
    isNotFound,
    isError: query.isError && !isNotFound,
    refetch: query.refetch,
  };
}
