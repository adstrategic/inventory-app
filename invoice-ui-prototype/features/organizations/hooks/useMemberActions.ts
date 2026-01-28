import { useMutation, useQueryClient } from "@tanstack/react-query";
import { membersApi, useMembersQueries } from "../services/members.service";

// Hook to resend invitation
export function useResendInvitation() {
  const queryClient = useQueryClient();
  const queries = useMembersQueries();

  return useMutation({
    mutationFn: (invitationId: string) =>
      membersApi.resendInvitation(invitationId),
    onSuccess: () => {
      // Invalidate members list to refresh data
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook to remove member
export function useRemoveMember() {
  const queryClient = useQueryClient();
  const queries = useMembersQueries();

  return useMutation({
    mutationFn: (memberId: string) => membersApi.removeMember(memberId),
    onSuccess: () => {
      // Invalidate members list to refresh data
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}
