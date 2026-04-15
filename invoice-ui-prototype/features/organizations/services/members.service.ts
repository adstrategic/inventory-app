import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import { Member, MembersResponse } from "../types/server-types";


// Helper function to get auth headers

export const membersApi = {
  // Get all members
  async getMembers(): Promise<MembersResponse> {
    const response = await apiFetch(`${API_BASE_URL}/api/organizations/members`, {
      method: "GET",
    });

    return handleApiResponse<MembersResponse>(response);
  },

  // Resend invitation to pending member
  async resendInvitation(invitationId: string): Promise<{ message: string }> {
    // TODO: Implement when backend endpoint is available
    // For now, this is a placeholder
    const response = await apiFetch(
      `${API_BASE_URL}/api/organizations/invitations/${invitationId}/resend`,
      {
        method: "POST",
      }
    );

    return handleApiResponse<{ message: string }>(response);
  },

  // Remove member from organization
  async removeMember(memberId: string): Promise<{ message: string }> {
    // For now, this is a placeholder
    const response = await apiFetch(
      `${API_BASE_URL}/api/organizations/members/${memberId}`,
      {
        method: "DELETE",
      }
    );

    return handleApiResponse<{ message: string }>(response);
  },
};

// React Query keys helper
export const useMembersQueries = () => {
  return {
    keys: {
      all: ["members"] as const,
      lists: () => [...useMembersQueries().keys.all, "list"] as const,
      list: () => [...useMembersQueries().keys.lists()] as const,
      details: () => [...useMembersQueries().keys.all, "detail"] as const,
      detail: (memberId: string) =>
        [...useMembersQueries().keys.details(), memberId] as const,
    },
  };
};

export default membersApi;
