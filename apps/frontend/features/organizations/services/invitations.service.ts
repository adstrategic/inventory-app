import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import { Invitation, InvitationsResponse } from "../types/server-types";
import { InvitationFormData } from "../schemas/invitation-schema";


// Helper function to get auth headers

export const invitationsApi = {
  // Get invitations with pagination and filters
  async getInvitations(params?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
  }): Promise<InvitationsResponse> {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.status) searchParams.set("status", params.status);
    if (params?.search) searchParams.set("search", params.search);

    const response = await apiFetch(
      `${API_BASE_URL}/api/organizations/invitations?${searchParams}`,
      {
        method: "GET",
      }
    );

    return handleApiResponse<InvitationsResponse>(response);
  },

  // Create new invitation
  async createInvitation(data: InvitationFormData): Promise<Invitation> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/organizations/invitations`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );

    return handleApiResponse<Invitation>(response);
  },

  // Cancel invitation
  async cancelInvitation(code: string): Promise<{ message: string }> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/organizations/invitations/${code}`,
      {
        method: "DELETE",
      }
    );

    return handleApiResponse<{ message: string }>(response);
  },

  // Verify invitation code (public endpoint - no auth required)
  async verifyInvitationCode(code: string): Promise<Invitation> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/organizations/invitations/${code}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return handleApiResponse<Invitation>(response);
  },
};

// React Query keys helper
export const useInvitationsQueries = () => {
  return {
    keys: {
      all: ["invitations"] as const,
      lists: () => [...useInvitationsQueries().keys.all, "list"] as const,
      list: (params?: {
        page?: number;
        limit?: number;
        status?: string;
        search?: string;
      }) => [...useInvitationsQueries().keys.lists(), params] as const,
      details: () => [...useInvitationsQueries().keys.all, "detail"] as const,
      detail: (code: string) =>
        [...useInvitationsQueries().keys.details(), code] as const,
    },
  };
};

export default invitationsApi;
