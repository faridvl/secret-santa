import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiServiceClient } from '@/shared/api/api-service-client';
import { API_ENDPOINTS } from '@/shared/api/endpoints';
import { GROUP_QUERY_KEYS } from '@/shared/api/querys/groups/group-query';
import type {
  ClaimPayload,
  CreateGroupPayload,
  CreatedGroup,
  MyParticipant,
  WishlistPayload,
} from '@/types/groups/group.types';

export function useCreateGroupMutation() {
  return useMutation({
    mutationFn: (payload: CreateGroupPayload) =>
      apiServiceClient.post<CreatedGroup>(API_ENDPOINTS.groups.create, payload),
  });
}

export function useClaimNameMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ClaimPayload) =>
      apiServiceClient.post<MyParticipant>(API_ENDPOINTS.groups.claim(slug), payload),
    onSettled: () => queryClient.invalidateQueries({ queryKey: GROUP_QUERY_KEYS.bySlug(slug) }),
  });
}

export function useUpdateWishlistMutation(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: WishlistPayload) =>
      apiServiceClient.put<WishlistPayload>(API_ENDPOINTS.groups.myWishlist(slug), payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: GROUP_QUERY_KEYS.bySlug(slug) }),
  });
}
