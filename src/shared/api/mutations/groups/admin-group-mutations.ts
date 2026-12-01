import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiServiceClient } from '@/shared/api/api-service-client';
import { API_ENDPOINTS } from '@/shared/api/endpoints';
import { ADMIN_GROUP_QUERY_KEYS } from '@/shared/api/querys/groups/admin-group-query';
import { GROUP_QUERY_KEYS } from '@/shared/api/querys/groups/group-query';
import type {
  AddExclusionPayload,
  AddParticipantPayload,
  AddParticipantsBulkPayload,
  AddParticipantsBulkResult,
  AdminExclusion,
  AdminGroup,
  AdminParticipant,
  DrawState,
  RecoveryLink,
  UpdateGroupPayload,
  WishlistDeadlinePayload,
} from '@/types/groups/group.types';

/** Toda acción del admin cambia lo que ve el grupo y lo que ve el panel: se refrescan ambos. */
function useAdminChange<TVariables, TResult>(
  token: string,
  slug: string | undefined,
  mutationFn: (variables: TVariables) => Promise<TResult>,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ADMIN_GROUP_QUERY_KEYS.byToken(token) });
      if (slug) {
        await queryClient.invalidateQueries({ queryKey: GROUP_QUERY_KEYS.bySlug(slug) });
      }
    },
  });
}

export function useUpdateGroupMutation(token: string, slug?: string) {
  return useAdminChange(token, slug, (payload: UpdateGroupPayload) =>
    apiServiceClient.patch<AdminGroup>(API_ENDPOINTS.admin.detail(token), payload),
  );
}

export function useUpdateWishlistDeadlineMutation(token: string, slug?: string) {
  return useAdminChange(token, slug, (payload: WishlistDeadlinePayload) =>
    apiServiceClient.put<AdminGroup>(API_ENDPOINTS.admin.wishlistDeadline(token), payload),
  );
}

export function useAddParticipantMutation(token: string, slug?: string) {
  return useAdminChange(token, slug, (payload: AddParticipantPayload) =>
    apiServiceClient.post<AdminParticipant>(API_ENDPOINTS.admin.participants(token), payload),
  );
}

export function useAddParticipantsBulkMutation(token: string, slug?: string) {
  return useAdminChange(token, slug, (payload: AddParticipantsBulkPayload) =>
    apiServiceClient.post<AddParticipantsBulkResult>(
      API_ENDPOINTS.admin.participantsBulk(token),
      payload,
    ),
  );
}

export function useRemoveParticipantMutation(token: string, slug?: string) {
  return useAdminChange(token, slug, (participantId: string) =>
    apiServiceClient.delete<null>(API_ENDPOINTS.admin.participant(token, participantId)),
  );
}

export function useReleaseParticipantMutation(token: string, slug?: string) {
  return useAdminChange(token, slug, (participantId: string) =>
    apiServiceClient.post<null>(API_ENDPOINTS.admin.releaseParticipant(token, participantId)),
  );
}

/** No cambia datos del grupo: solo pide el link, así que no refresca nada. */
export function useRecoveryLinkMutation(token: string) {
  return useMutation({
    mutationFn: (participantId: string) =>
      apiServiceClient.post<RecoveryLink>(API_ENDPOINTS.admin.recoveryLink(token, participantId)),
  });
}

export function useAddExclusionMutation(token: string, slug?: string) {
  return useAdminChange(token, slug, (payload: AddExclusionPayload) =>
    apiServiceClient.post<AdminExclusion>(API_ENDPOINTS.admin.exclusions(token), payload),
  );
}

export function useRemoveExclusionMutation(token: string, slug?: string) {
  return useAdminChange(token, slug, (exclusionId: string) =>
    apiServiceClient.delete<null>(API_ENDPOINTS.admin.exclusion(token, exclusionId)),
  );
}

export function useDrawMutation(token: string, slug?: string) {
  return useAdminChange(token, slug, () =>
    apiServiceClient.post<DrawState>(API_ENDPOINTS.admin.draw(token)),
  );
}

export function useUndoDrawMutation(token: string, slug?: string) {
  return useAdminChange(token, slug, () =>
    apiServiceClient.post<DrawState>(API_ENDPOINTS.admin.undoDraw(token)),
  );
}
