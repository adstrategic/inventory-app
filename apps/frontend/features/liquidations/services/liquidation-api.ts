import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type { ServerLiquidation } from "../types/server-types";

const BASE = `${API_BASE_URL}/api/inventario/liquidations`;

/**
 * Reads the liquidation error body the same way handleApiResponse does, so a
 * failed PDF request surfaces the backend message ("Only main purchase orders
 * can be liquidated") instead of a generic status code.
 */
async function throwApiError(response: Response): Promise<never> {
  const errorData = await response.json().catch(() => ({}));
  throw new Error(
    errorData?.message || `Error ${response.status}: ${response.statusText}`,
  );
}

export const liquidationApi = {
  async get(secuencia: number): Promise<ServerLiquidation> {
    const response = await apiFetch(`${BASE}/${secuencia}`, { method: "GET" });
    return handleApiResponse<ServerLiquidation>(response);
  },

  /** Saves the liquidation note; the backend returns the refreshed figures. */
  async saveNotes(
    secuencia: number,
    notes: string,
  ): Promise<ServerLiquidation> {
    const response = await apiFetch(`${BASE}/${secuencia}/notes`, {
      method: "PATCH",
      body: JSON.stringify({ notes }),
    });
    return handleApiResponse<ServerLiquidation>(response);
  },

  /**
   * Fetches the liquidation document. Returns the Blob rather than an object
   * URL so the caller owns the URL's lifetime (create on render, revoke on
   * unmount) — see useLiquidationPdfUrl.
   */
  async fetchPdfBlob(secuencia: number): Promise<Blob> {
    const response = await apiFetch(`${BASE}/${secuencia}/pdf`, {
      method: "GET",
    });
    if (!response.ok) {
      return throwApiError(response);
    }
    return response.blob();
  },

  async downloadPdf(secuencia: number): Promise<void> {
    const blob = await liquidationApi.fetchPdfBlob(secuencia);
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `liquidation-${secuencia}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },
};

// React Query key factory — mirrors purchase-orders/services.
export function useLiquidationQueries() {
  const all = ["liquidations"] as const;
  const details = () => [...all, "detail"] as const;
  const documents = () => [...all, "document"] as const;
  return {
    keys: {
      all,
      details,
      detail: (secuencia: number) => [...details(), secuencia] as const,
      documents,
      document: (secuencia: number) => [...documents(), secuencia] as const,
    },
  };
}

export default liquidationApi;
