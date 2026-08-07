import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type { ServerPackageList } from "../types/server-types";

const BASE = `${API_BASE_URL}/api/inventario/package-lists`;

export interface RegisterPackageListLine {
  POUId: number;
  cantidad: number;
}

export interface RegisterPackageListData {
  PLGNro: string;
  PLGFechaRecepcion: string;
  PLGObservaciones?: string | null;
  lineas: RegisterPackageListLine[];
}

export const packageListApi = {
  async listByPurchaseOrder(
    purchaseOrderSecuencia: number,
  ): Promise<ServerPackageList[]> {
    const response = await apiFetch(
      `${BASE}/by-purchase-order/${purchaseOrderSecuencia}`,
      { method: "GET" },
    );
    return handleApiResponse<ServerPackageList[]>(response);
  },

  async getBySecuencia(secuencia: number): Promise<ServerPackageList> {
    const response = await apiFetch(`${BASE}/${secuencia}`, { method: "GET" });
    return handleApiResponse<ServerPackageList>(response);
  },

  async register(
    purchaseOrderSecuencia: number,
    data: RegisterPackageListData,
  ): Promise<ServerPackageList> {
    const response = await apiFetch(
      `${BASE}/purchase-order/${purchaseOrderSecuencia}`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );
    const result = await handleApiResponse<{
      packageList: ServerPackageList;
    }>(response);
    return result.packageList;
  },
};

export const packageListUtils = {
  estadoLabel: (estado: "PENDING_INVOICE" | "INVOICED"): string =>
    estado === "PENDING_INVOICE" ? "Pending invoice" : "Invoiced",
};

export default packageListApi;
