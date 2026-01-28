import { getSession } from "next-auth/react";
import handleApiResponse from "@/lib/api/handleApiResponse";
import { Member, MembersResponse } from "../types/server-types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Helper function to get auth headers
async function getAuthHeaders(): Promise<HeadersInit> {
  const session = await getSession();

  if (!session?.accessToken) {
    throw new Error("No hay sesión activa");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.accessToken}`,
  };
}

export const membersApi = {
  // Get all members
  async getMembers(): Promise<MembersResponse> {
    const response = await fetch(`${API_BASE_URL}/api/organizations/members`, {
      method: "GET",
      headers: await getAuthHeaders(),
    });

    return handleApiResponse<MembersResponse>(response);
  },

  // Resend invitation to pending member
  async resendInvitation(invitationId: string): Promise<{ message: string }> {
    // TODO: Implement when backend endpoint is available
    // For now, this is a placeholder
    const response = await fetch(
      `${API_BASE_URL}/api/organizations/invitations/${invitationId}/resend`,
      {
        method: "POST",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<{ message: string }>(response);
  },

  // Remove member from organization
  async removeMember(memberId: string): Promise<{ message: string }> {
    // For now, this is a placeholder
    const response = await fetch(
      `${API_BASE_URL}/api/organizations/members/${memberId}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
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
