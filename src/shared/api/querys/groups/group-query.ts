import { useQuery } from '@tanstack/react-query';
import { apiServiceClient } from '@/shared/api/api-service-client';
import { API_ENDPOINTS } from '@/shared/api/endpoints';
import type { PublicGroup } from '@/types/groups/group.types';

export const GROUP_QUERY_KEYS = {
  bySlug: (slug: string) => ['group', slug] as const,
};

export function useGroupQuery(slug: string) {
  return useQuery({
    queryKey: GROUP_QUERY_KEYS.bySlug(slug),
    queryFn: () => apiServiceClient.get<PublicGroup>(API_ENDPOINTS.groups.detail(slug)),
  });
}
