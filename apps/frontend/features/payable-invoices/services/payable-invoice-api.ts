import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  EstadoPayableInvoice,
  ServerPayableInvoice,
  ServerPayableInvoicesResponse,
  ServerEligiblePurchaseOrder,
} from "../types/server-types";

const BASE = `${API_BASE_URL}/api/inventario/payable-invoices`;

/** Columns the list endpoint can sort by (mirrors the backend enum). */
export type PayableInvoiceSortKey =
  | "PIGFechaCreado"
  | "PIGNro"
  | "PIGNroFactura"
  | "supplier"
  | "PIGValorTotalAjustado"
  | "PIGSaldo"
  | "PIGFechaVencimiento"
  | "PIGEstado";

export interface ListPayableInvoicesParams {
  page?: number;
  search?: string;
  estado?: EstadoPayableInvoice;
  proveedorId?: number;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: PayableInvoiceSortKey;
  sortOrder?: "asc" | "desc";
}

// SECONDARY purchase orders: service lines + amounts.
export interface RegisterPayableInvoiceLine {
  POUId?: number | null;
  descripcion: string;
  vrUnitario: number;
}

export interface RegisterPayableInvoiceData {
  /** The supplier's own invoice number — mandatory, it identifies the document. */
  PIGNroFactura: string;
  PIGFechaCreado: string;
  PIGFechaVencimiento?: string | null;
  lineas: RegisterPayableInvoiceLine[];
}

// MAIN purchase orders: the invoice covers package lists and prices every item.
export interface RegisterFromPackageListsLine {
  PLUId: number;
  vrUnitario: number;
}

export interface RegisterFromPackageListsEntry {
  PLGId: number;
  lineas: RegisterFromPackageListsLine[];
}

export interface RegisterFromPackageListsData {
  /** The supplier's own invoice number — mandatory, it identifies the document. */
  PIGNroFactura: string;
  PIGFechaCreado: string;
  PIGFechaVencimiento?: string | null;
  packageLists: RegisterFromPackageListsEntry[];
}

export const payableInvoiceApi = {
  async list(
    params?: ListPayableInvoicesParams,
  ): Promise<ServerPayableInvoicesResponse> {
    const sp = new URLSearchParams();
    if (params?.page) sp.set("page", String(params.page));
    if (params?.search) sp.set("search", params.search);
    if (params?.estado) sp.set("estado", params.estado);
    if (params?.proveedorId) sp.set("proveedorId", String(params.proveedorId));
    if (params?.dateFrom) sp.set("dateFrom", params.dateFrom);
    if (params?.dateTo) sp.set("dateTo", params.dateTo);
    if (params?.sortBy) sp.set("sortBy", params.sortBy);
    if (params?.sortOrder) sp.set("sortOrder", params.sortOrder);
    const response = await apiFetch(`${BASE}?${sp}`, { method: "GET" });
    return handleApiResponse<ServerPayableInvoicesResponse>(response);
  },

  async getBySecuencia(secuencia: number): Promise<ServerPayableInvoice> {
    const response = await apiFetch(`${BASE}/${secuencia}`, { method: "GET" });
    return handleApiResponse<ServerPayableInvoice>(response);
  },

  // A PO's package lists can be spread across several invoices → array.
  async getByPurchaseOrder(
    purchaseOrderSecuencia: number,
  ): Promise<ServerPayableInvoice[]> {
    const response = await apiFetch(
      `${BASE}/by-purchase-order/${purchaseOrderSecuencia}`,
      { method: "GET" },
    );
    return handleApiResponse<ServerPayableInvoice[]>(response);
  },

  // MAIN POs (issued, with at least one pending package list) for the
  // register-invoice selector.
  async eligiblePurchaseOrders(
    search?: string,
  ): Promise<ServerEligiblePurchaseOrder[]> {
    const sp = new URLSearchParams();
    if (search) sp.set("search", search);
    const response = await apiFetch(
      `${BASE}/eligible-purchase-orders?${sp}`,
      { method: "GET" },
    );
    return handleApiResponse<ServerEligiblePurchaseOrder[]>(response);
  },

  // SECONDARY purchase orders only.
  async register(
    purchaseOrderSecuencia: number,
    data: RegisterPayableInvoiceData,
  ): Promise<ServerPayableInvoice> {
    const response = await apiFetch(
      `${BASE}/purchase-order/${purchaseOrderSecuencia}`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );
    const result = await handleApiResponse<{
      payableInvoice: ServerPayableInvoice;
    }>(response);
    return result.payableInvoice;
  },

  // MAIN purchase orders: register from package lists (re-costs inventory).
  async registerFromPackageLists(
    data: RegisterFromPackageListsData,
  ): Promise<ServerPayableInvoice> {
    const response = await apiFetch(BASE, {
      method: "POST",
      body: JSON.stringify(data),
    });
    const result = await handleApiResponse<{
      payableInvoice: ServerPayableInvoice;
    }>(response);
    return result.payableInvoice;
  },
};

// Hook helpers for React Query keys — every payable-invoice query and
// invalidation (including mov-cxp) goes through this factory.
export const usePayableInvoiceQueries = () => {
  return {
    keys: {
      all: ["payableInvoices"] as const,
      lists: () => [...usePayableInvoiceQueries().keys.all, "list"] as const,
      list: (params?: ListPayableInvoicesParams) =>
        [...usePayableInvoiceQueries().keys.lists(), params] as const,
      details: () => [...usePayableInvoiceQueries().keys.all, "detail"] as const,
      detail: (secuencia: number) =>
        [...usePayableInvoiceQueries().keys.details(), secuencia] as const,
      movimientos: (secuencia: number) =>
        [
          ...usePayableInvoiceQueries().keys.all,
          "movimientos",
          secuencia,
        ] as const,
      eligiblePurchaseOrders: (search?: string) =>
        [
          ...usePayableInvoiceQueries().keys.all,
          "eligible-purchase-orders",
          search ?? "",
        ] as const,
      byPurchaseOrder: (purchaseOrderSecuencia: number) =>
        [
          ...usePayableInvoiceQueries().keys.all,
          "by-purchase-order",
          purchaseOrderSecuencia,
        ] as const,
    },
  };
};

// Utility functions
export const payableInvoiceUtils = {
  estadoLabel: (estado: EstadoPayableInvoice): string => {
    if (estado === "ACTIVE") return "Active";
    if (estado === "PAID") return "Paid";
    return "Voided";
  },

  /** Badge styling per status, following the dispatch-order colour convention. */
  estadoBadgeClassName: (estado: EstadoPayableInvoice): string => {
    if (estado === "PAID") return "bg-green-600 text-white";
    if (estado === "VOIDED") return "bg-gray-600 text-white";
    return "border-yellow-500 text-yellow-700";
  },

  estadoBadgeVariant: (estado: EstadoPayableInvoice): "default" | "outline" =>
    estado === "ACTIVE" ? "outline" : "default",
};

export default payableInvoiceApi;
