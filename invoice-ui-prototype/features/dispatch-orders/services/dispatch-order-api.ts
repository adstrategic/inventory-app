// features/dispatch-orders/services/dispatch-order-api.ts
import { getSession } from "next-auth/react";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  CreateDispatchOrderData,
  UpdateDispatchOrderData,
} from "../schemas/dispatch-order-schema";
import type {
  ServerDispatchOrder,
  ServerDispatchOrdersResponse,
  ServerNextNumberResponse,
  ServerCreateDispatchOrderResponse,
  ServerUpdateDispatchOrderResponse,
  ServerEmitDispatchOrderResponse,
} from "../types/server-types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Function helper to get headers with authentication
async function getAuthHeaders(): Promise<HeadersInit> {
  const session = await getSession();

  if (!session?.accessToken) {
    throw new Error("No active session");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.accessToken}`,
  };
}

// API Functions
export const dispatchOrderApi = {
  // Get all dispatch orders with pagination and filters
  async obtenerDispatchOrders(params?: {
    page?: number;
    limit?: number;
    search?: string;
    estado?: "DRAFT" | "EMITTED" | "DISPATCHED";
    clienteId?: number;
    vendedorId?: number;
    fechaDesde?: string;
    fechaHasta?: string;
  }): Promise<ServerDispatchOrdersResponse> {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.search) searchParams.set("search", params.search);
    if (params?.estado) searchParams.set("estado", params.estado);
    if (params?.clienteId)
      searchParams.set("clienteId", params.clienteId.toString());
    if (params?.vendedorId)
      searchParams.set("vendedorId", params.vendedorId.toString());
    if (params?.fechaDesde) searchParams.set("fechaDesde", params.fechaDesde);
    if (params?.fechaHasta) searchParams.set("fechaHasta", params.fechaHasta);

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/facturas?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<ServerDispatchOrdersResponse>(response);
  },

  // Get dispatch order by sequence
  async obtenerDispatchOrder(secuencia: number): Promise<ServerDispatchOrder> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/facturas/${secuencia}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<ServerDispatchOrder>(response);
  },

  // Get next dispatch order number
  async obtenerSiguienteNumero(): Promise<number> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/facturas/siguiente-numero`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    const result = await handleApiResponse<ServerNextNumberResponse>(response);
    return result.siguienteNumero;
  },

  // Create dispatch order header only (DRAFT)
  async crearDispatchOrderHeader(
    data: Omit<CreateDispatchOrderData, "dispatchOrderU">
  ): Promise<ServerDispatchOrder> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/facturas/headers`,
      {
        method: "POST",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );

    const result = await handleApiResponse<{
      dispatchOrder: ServerDispatchOrder;
    }>(response);
    return result.dispatchOrder;
  },

  // Create new dispatch order (DRAFT) - Legacy, kept for compatibility
  async crearDispatchOrder(
    data: CreateDispatchOrderData
  ): Promise<ServerCreateDispatchOrderResponse> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/facturas`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(data),
    });

    return handleApiResponse<ServerCreateDispatchOrderResponse>(response);
  },

  // Update dispatch order (DRAFT only)
  async actualizarDispatchOrder(
    id: number,
    data: UpdateDispatchOrderData
  ): Promise<ServerUpdateDispatchOrderResponse> {
    console.log("data", data);
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/facturas/${id}`,
      {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );

    return handleApiResponse<ServerUpdateDispatchOrderResponse>(response);
  },

  // Emit dispatch order (DRAFT → EMITTED)
  async emitirDispatchOrder(
    id: number,
    data: UpdateDispatchOrderData
  ): Promise<ServerEmitDispatchOrderResponse> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/facturas/${id}/emit`,
      {
        method: "PATCH",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );

    return handleApiResponse<ServerEmitDispatchOrderResponse>(response);
  },

  // Delete dispatch order (DRAFT only)
  async eliminarDispatchOrder(id: number): Promise<void> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/facturas/${id}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<void>(response);
  },

  // Add item to dispatch order
  async agregarDispatchOrderItem(
    orderId: number,
    itemData: {
      DOUInvcaruniId: number;
      DOUCantidad: number;
      DOUVrUnitario: number;
      DOUDescuento: number;
      DOUTieneImpuesto: boolean;
      DOULote?: number | null;
      DOUModoSalida: "MANUAL" | "AUTOMATICO";
      DOUReservar?: boolean;
    }
  ): Promise<ServerDispatchOrder["dispatchOrderU"]> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/facturas/${orderId}/items`,
      {
        method: "POST",
        headers: await getAuthHeaders(),
        body: JSON.stringify(itemData),
      }
    );

    const result = await handleApiResponse<{
      items: ServerDispatchOrder["dispatchOrderU"];
    }>(response);
    return result.items;
  },

  // Update dispatch order item
  async actualizarDispatchOrderItem(
    orderId: number,
    itemId: number,
    updateData: {
      DOUCantidad?: number;
      DOUVrUnitario?: number;
      DOUDescuento?: number;
      DOUTieneImpuesto?: boolean;
      DOULote?: number | null;
      DOUDetalle?: string;
      DOUReservar?: boolean;
    }
  ): Promise<ServerDispatchOrder["dispatchOrderU"]> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/facturas/${orderId}/items/${itemId}`,
      {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(updateData),
      }
    );

    const result = await handleApiResponse<{
      items: ServerDispatchOrder["dispatchOrderU"];
    }>(response);
    return result.items;
  },

  // Delete dispatch order item
  async eliminarDispatchOrderItem(
    orderId: number,
    itemId: number
  ): Promise<void> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/facturas/${orderId}/items/${itemId}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<void>(response);
  },
};

// Hook helpers for React Query keys
export const useDispatchOrderQueries = () => {
  return {
    keys: {
      all: ["dispatchOrders"] as const,
      lists: () => [...useDispatchOrderQueries().keys.all, "list"] as const,
      list: (params?: {
        page?: number;
        estado?: "DRAFT" | "EMITTED" | "DISPATCHED";
        clienteId?: number;
        search?: string;
      }) => [...useDispatchOrderQueries().keys.lists(), params] as const,
      details: () => [...useDispatchOrderQueries().keys.all, "detail"] as const,
      detail: (secuencia: number) =>
        [...useDispatchOrderQueries().keys.details(), secuencia] as const,
      siguienteNumero: () =>
        [...useDispatchOrderQueries().keys.all, "siguienteNumero"] as const,
    },
  };
};

// Utility functions
export const dispatchOrderUtils = {
  // Format currency
  formatearMoneda: (valor: number): string => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(valor);
  },

  // Format date
  formatearFecha: (fecha: string | null): string => {
    if (!fecha) return "N/A";
    return new Date(fecha).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  },

  // Get status label in English
  obtenerEstadoLabel: (
    estado: "DRAFT" | "EMITTED" | "DISPATCHED" | "INVOICED" | "CANCELLED"
  ): string => {
    switch (estado) {
      case "DRAFT":
        return "Unissued";
      case "EMITTED":
        return "Issued";
      case "DISPATCHED":
        return "Dispatched";
      case "INVOICED":
        return "Invoiced";
      case "CANCELLED":
        return "Cancelled";
      default:
        return estado;
    }
  },

  // Get payment type label
  obtenerTipoPagoLabel: (tipo: "CONTADO" | "CANJE" | "CREDITO"): string => {
    if (tipo === "CONTADO") return "Cash";
    if (tipo === "CANJE") return "Exchange";
    return "Credit";
  },

  // Calculate dispatch order total from items
  calcularTotalDispatchOrder: (dispatchOrder: ServerDispatchOrder): number => {
    if (
      !dispatchOrder.dispatchOrderU ||
      dispatchOrder.dispatchOrderU.length === 0
    )
      return 0;

    return dispatchOrder.dispatchOrderU.reduce((total, item) => {
      // Use calculated values from server
      return total + Number(item.DOUVrBruto);
    }, 0);
  },
};

export default dispatchOrderApi;
