import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  LeadGenCatalogResponse,
  SaveLeadGenCatalogPayload,
  SendPriceListPayload,
  SendPriceListResponse,
} from "../types/server-types";

export const leadGenerationApi = {
  async getCatalog(): Promise<LeadGenCatalogResponse> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/lead-generation`,
      { method: "GET" },
    );
    return handleApiResponse<LeadGenCatalogResponse>(response);
  },

  async saveCatalog(
    payload: SaveLeadGenCatalogPayload,
  ): Promise<LeadGenCatalogResponse> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/lead-generation`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      },
    );
    return handleApiResponse<LeadGenCatalogResponse>(response);
  },

  async sendPriceList(
    payload: SendPriceListPayload,
  ): Promise<SendPriceListResponse> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/lead-generation/send-price-list`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
    return handleApiResponse<SendPriceListResponse>(response);
  },
};

export const useLeadGenerationQueries = () => {
  return {
    keys: {
      all: ["lead-generation"] as const,
      catalog: () => [...useLeadGenerationQueries().keys.all, "catalog"] as const,
    },
  };
};
