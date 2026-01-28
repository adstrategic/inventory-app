import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { keepPreviousData } from "@tanstack/react-query";
import {
  invitationsApi,
  useInvitationsQueries,
} from "../services/invitations.service";
import { InvitationsResponse } from "../types/server-types";
import { InvitationFormData } from "../schemas/invitation-schema";

// Hook to get invitations list
export function useInvitations(params?: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  enabled?: boolean;
}) {
  const queries = useInvitationsQueries();
  const { enabled = true, ...queryParams } = params || {};

  return useQuery({
    queryKey: queries.keys.list(queryParams),
    queryFn: () => invitationsApi.getInvitations(queryParams),
    enabled,
    placeholderData: keepPreviousData,
  });
}

// Hook to create invitation
export function useCreateInvitation() {
  const queryClient = useQueryClient();
  const queries = useInvitationsQueries();

  return useMutation({
    mutationFn: (data: InvitationFormData) =>
      invitationsApi.createInvitation(data),
    onSuccess: () => {
      // Invalidate all invitation lists
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook to cancel invitation
export function useCancelInvitation() {
  const queryClient = useQueryClient();
  const queries = useInvitationsQueries();

  return useMutation({
    mutationFn: (code: string) => invitationsApi.cancelInvitation(code),
    onSuccess: () => {
      // Invalidate all invitation lists
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook to verify invitation code (public)
export function useVerifyInvitationCode(code: string, enabled: boolean = true) {
  const queries = useInvitationsQueries();

  return useQuery({
    queryKey: queries.keys.detail(code),
    queryFn: () => invitationsApi.verifyInvitationCode(code),
    enabled: enabled && !!code,
  });
}
