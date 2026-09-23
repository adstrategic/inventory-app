import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  CreateLeadPayload,
  LeadMutationResponse,
  LeadsListResponse,
  UpdateLeadPayload,
} from "../types/server-types";

export const leadsApi = {
  async list(): Promise<LeadsListResponse> {
    const response = await apiFetch(`${API_BASE_URL}/api/inventario/leads`, {
      method: "GET",
    });
    return handleApiResponse<LeadsListResponse>(response);
  },

  async create(payload: CreateLeadPayload): Promise<LeadMutationResponse> {
    const response = await apiFetch(`${API_BASE_URL}/api/inventario/leads`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return handleApiResponse<LeadMutationResponse>(response);
  },

  async update(
    id: number,
    payload: UpdateLeadPayload,
  ): Promise<LeadMutationResponse> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/leads/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
    );
    return handleApiResponse<LeadMutationResponse>(response);
  },

  async remove(id: number): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/leads/${id}`,
      { method: "DELETE" },
    );
    if (!response.ok && response.status !== 204) {
      await handleApiResponse(response);
    }
  },
};

export const useLeadsQueries = () => {
  return {
    keys: {
      all: ["leads"] as const,
      list: () => [...useLeadsQueries().keys.all, "list"] as const,
    },
  };
};
