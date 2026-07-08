import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  ServerPayableInvoice,
  ServerPayableInvoicesResponse,
  ServerEligiblePurchaseOrder,
} from "../types/server-types";

const BASE = `${API_BASE_URL}/api/inventario/payable-invoices`;

// SECONDARY purchase orders: service lines + amounts.
export interface RegisterPayableInvoiceLine {
  POUId?: number | null;
  descripcion: string;
  vrUnitario: number;
}

export interface RegisterPayableInvoiceData {
  PIGNroFactura?: string | null;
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
  PIGNroFactura?: string | null;
  PIGFechaCreado: string;
  PIGFechaVencimiento?: string | null;
  packageLists: RegisterFromPackageListsEntry[];
}

export const payableInvoiceApi = {
  async list(params?: {
    page?: number;
    search?: string;
    estado?: "ACTIVE" | "PAID" | "VOIDED";
    proveedorId?: number;
  }): Promise<ServerPayableInvoicesResponse> {
    const sp = new URLSearchParams();
    if (params?.page) sp.set("page", String(params.page));
    if (params?.search) sp.set("search", params.search);
    if (params?.estado) sp.set("estado", params.estado);
    if (params?.proveedorId) sp.set("proveedorId", String(params.proveedorId));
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

export const payableInvoiceUtils = {
  estadoLabel: (estado: "ACTIVE" | "PAID" | "VOIDED"): string => {
    if (estado === "ACTIVE") return "Active";
    if (estado === "PAID") return "Paid";
    return "Voided";
  },
};

export default payableInvoiceApi;
