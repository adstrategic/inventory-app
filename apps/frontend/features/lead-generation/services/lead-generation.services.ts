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

  async downloadPriceList(payload: SendPriceListPayload): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/lead-generation/download-price-list`,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        message: "Error downloading PDF",
      }));
      throw new Error(error.message || "Error downloading PDF");
    }

    const disposition = response.headers.get("Content-Disposition");
    const filenameMatch = disposition?.match(/filename="?([^"]+)"?/);
    const filename =
      filenameMatch?.[1] ??
      `cima-price-list-${new Date().toISOString().slice(0, 10)}.pdf`;

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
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
