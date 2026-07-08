import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  ServerPurchaseOrder,
  ServerPurchaseOrdersResponse,
  ServerPurchaseOrderItem,
  ServerMainPurchaseOrdersResponse,
} from "../types/server-types";

const BASE = `${API_BASE_URL}/api/inventario/purchase-orders`;

export interface CreatePurchaseOrderHeaderData {
  POGProveedorId: number;
  POGTipo: "MAIN" | "SECONDARY";
  POGParentPurchaseOrderId?: number | null;
  POGNroReferencia?: string | null;
  POGCorreo1: string;
  POGCorreo2?: string | null;
  POGTelefono1?: string | null;
  POGCiudadId?: number | null;
  POGObservaciones?: string | null;
  POGFechaCreado: string;
}

export interface PurchaseOrderItemData {
  POUInvcaruniId?: number | null;
  POUDescripcion?: string;
  POUCantidad?: number | null;
}

export const purchaseOrderApi = {
  async list(params?: {
    page?: number;
    search?: string;
    estado?: "DRAFT" | "ISSUED";
    tipo?: "MAIN" | "SECONDARY";
    proveedorId?: number;
  }): Promise<ServerPurchaseOrdersResponse> {
    const sp = new URLSearchParams();
    if (params?.page) sp.set("page", String(params.page));
    if (params?.search) sp.set("search", params.search);
    if (params?.estado) sp.set("estado", params.estado);
    if (params?.tipo) sp.set("tipo", params.tipo);
    if (params?.proveedorId) sp.set("proveedorId", String(params.proveedorId));
    const response = await apiFetch(`${BASE}?${sp}`, { method: "GET" });
    return handleApiResponse<ServerPurchaseOrdersResponse>(response);
  },

  async getBySecuencia(secuencia: number): Promise<ServerPurchaseOrder> {
    const response = await apiFetch(`${BASE}/${secuencia}`, { method: "GET" });
    return handleApiResponse<ServerPurchaseOrder>(response);
  },

  async getSiguienteNumero(): Promise<number> {
    const response = await apiFetch(`${BASE}/siguiente-numero`, {
      method: "GET",
    });
    const result = await handleApiResponse<{ siguienteNumero: number }>(
      response,
    );
    return result.siguienteNumero;
  },

  async listMainOrders(
    search?: string,
  ): Promise<ServerMainPurchaseOrdersResponse> {
    const sp = new URLSearchParams();
    if (search) sp.set("search", search);
    const response = await apiFetch(`${BASE}/main-orders?${sp}`, {
      method: "GET",
    });
    return handleApiResponse<ServerMainPurchaseOrdersResponse>(response);
  },

  async createHeader(
    data: CreatePurchaseOrderHeaderData,
  ): Promise<ServerPurchaseOrder> {
    const response = await apiFetch(`${BASE}/headers`, {
      method: "POST",
      body: JSON.stringify(data),
    });
    const result = await handleApiResponse<{
      purchaseOrder: ServerPurchaseOrder;
    }>(response);
    return result.purchaseOrder;
  },

  async updateHeader(
    secuencia: number,
    data: Partial<CreatePurchaseOrderHeaderData>,
  ): Promise<ServerPurchaseOrder> {
    const response = await apiFetch(`${BASE}/${secuencia}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
    const result = await handleApiResponse<{
      purchaseOrder: ServerPurchaseOrder;
    }>(response);
    return result.purchaseOrder;
  },

  async remove(secuencia: number): Promise<void> {
    const response = await apiFetch(`${BASE}/${secuencia}`, {
      method: "DELETE",
    });
    return handleApiResponse<void>(response);
  },

  async addItem(
    secuencia: number,
    data: PurchaseOrderItemData,
  ): Promise<ServerPurchaseOrderItem[]> {
    const response = await apiFetch(`${BASE}/${secuencia}/items`, {
      method: "POST",
      body: JSON.stringify(data),
    });
    const result = await handleApiResponse<{
      items: ServerPurchaseOrderItem[];
    }>(response);
    return result.items;
  },

  async updateItem(
    secuencia: number,
    itemId: number,
    data: PurchaseOrderItemData,
  ): Promise<ServerPurchaseOrderItem[]> {
    const response = await apiFetch(`${BASE}/${secuencia}/items/${itemId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
    const result = await handleApiResponse<{
      items: ServerPurchaseOrderItem[];
    }>(response);
    return result.items;
  },

  async removeItem(
    secuencia: number,
    itemId: number,
  ): Promise<ServerPurchaseOrderItem[]> {
    const response = await apiFetch(`${BASE}/${secuencia}/items/${itemId}`, {
      method: "DELETE",
    });
    const result = await handleApiResponse<{
      items: ServerPurchaseOrderItem[];
    }>(response);
    return result.items;
  },

  async issue(secuencia: number): Promise<ServerPurchaseOrder> {
    const response = await apiFetch(`${BASE}/${secuencia}/issue`, {
      method: "PATCH",
      body: JSON.stringify({}),
    });
    const result = await handleApiResponse<{
      purchaseOrder: ServerPurchaseOrder;
    }>(response);
    return result.purchaseOrder;
  },

  // Re-generates the PDF from the current items and re-sends it to the
  // supplier through the same outbox path as the initial issue.
  async reissue(secuencia: number): Promise<ServerPurchaseOrder> {
    const response = await apiFetch(`${BASE}/${secuencia}/reissue`, {
      method: "PATCH",
      body: JSON.stringify({}),
    });
    const result = await handleApiResponse<{
      purchaseOrder: ServerPurchaseOrder;
    }>(response);
    return result.purchaseOrder;
  },

  async downloadPDF(secuencia: number): Promise<void> {
    const response = await apiFetch(`${BASE}/${secuencia}/pdf`, {
      method: "GET",
    });
    if (!response.ok) {
      throw new Error("Error downloading PDF");
    }
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `purchase-order-${secuencia}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },
};

export const purchaseOrderUtils = {
  estadoLabel: (estado: "DRAFT" | "ISSUED"): string =>
    estado === "DRAFT" ? "Draft" : "Issued",
  tipoLabel: (tipo: "MAIN" | "SECONDARY"): string =>
    tipo === "MAIN" ? "Main" : "Secondary",
};

export default purchaseOrderApi;
