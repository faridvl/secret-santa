import { useQuery } from '@tanstack/react-query';
import { apiServiceClient } from '@/shared/api/api-service-client';
import { API_ENDPOINTS } from '@/shared/api/endpoints';
import type { AdminGroup } from '@/types/groups/group.types';

export const ADMIN_GROUP_QUERY_KEYS = {
  byToken: (token: string) => ['admin-group', token] as const,
};

export function useAdminGroupQuery(token: string) {
  return useQuery({
    queryKey: ADMIN_GROUP_QUERY_KEYS.byToken(token),
    queryFn: () => apiServiceClient.get<AdminGroup>(API_ENDPOINTS.admin.detail(token)),
  });
}
