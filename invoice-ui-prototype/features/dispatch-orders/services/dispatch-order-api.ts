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
import type { TipoPago } from "@/features/facturas/types/server-types";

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
      `${API_BASE_URL}/api/inventario/dispatch-orders?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      },
    );

    return handleApiResponse<ServerDispatchOrdersResponse>(response);
  },

  // Get dispatch order by sequence
  async obtenerDispatchOrder(secuencia: number): Promise<ServerDispatchOrder> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${secuencia}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      },
    );

    return handleApiResponse<ServerDispatchOrder>(response);
  },

  // Get next dispatch order number
  async obtenerSiguienteNumero(): Promise<number> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/siguiente-numero`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      },
    );

    const result = await handleApiResponse<ServerNextNumberResponse>(response);
    return result.siguienteNumero;
  },

  // Create dispatch order header only (DRAFT)
  async crearDispatchOrderHeader(
    data: Omit<CreateDispatchOrderData, "dispatchOrderU">,
  ): Promise<ServerDispatchOrder> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/headers`,
      {
        method: "POST",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      },
    );

    const result = await handleApiResponse<{
      dispatchOrder: ServerDispatchOrder;
    }>(response);
    return result.dispatchOrder;
  },

  // Update dispatch order header (DRAFT only)
  // Note: Items are updated separately via agregarDispatchOrderItem, actualizarDispatchOrderItem, etc.
  async actualizarDispatchOrder(
    id: number,
    data: UpdateDispatchOrderData,
  ): Promise<ServerUpdateDispatchOrderResponse> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${id}`,
      {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      },
    );

    return handleApiResponse<ServerUpdateDispatchOrderResponse>(response);
  },

  // Emit dispatch order (DRAFT → EMITTED)
  async emitirDispatchOrder(
    id: number,
    data: UpdateDispatchOrderData,
  ): Promise<ServerEmitDispatchOrderResponse> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${id}/emit`,
      {
        method: "PATCH",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      },
    );

    return handleApiResponse<ServerEmitDispatchOrderResponse>(response);
  },

  // Delete dispatch order (DRAFT only)
  async eliminarDispatchOrder(id: number): Promise<void> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${id}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      },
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
      DOULote: number | null;
      DOUNroDocumento: string | null;
      DOUModoSalida: "MANUAL" | "AUTOMATICO";
      DOUReservar?: boolean;
    },
  ): Promise<ServerDispatchOrder["dispatchOrderU"]> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${orderId}/items`,
      {
        method: "POST",
        headers: await getAuthHeaders(),
        body: JSON.stringify(itemData),
      },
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
      DOUNroDocumento?: string | null;
      DOUDetalle?: string;
      DOUReservar?: boolean;
    },
  ): Promise<{
    items: ServerDispatchOrder["dispatchOrderU"];
    warnings?: Array<{ field: string; message: string; type: string }>;
  }> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${orderId}/items/${itemId}`,
      {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(updateData),
      },
    );

    const result = await handleApiResponse<{
      items: ServerDispatchOrder["dispatchOrderU"];
      warnings?: Array<{ field: string; message: string; type: string }>;
    }>(response);
    return {
      items: result.items,
      warnings: result.warnings,
    };
  },

  // Delete dispatch order item
  async eliminarDispatchOrderItem(
    orderId: number,
    itemId: number,
  ): Promise<void> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${orderId}/items/${itemId}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      },
    );

    return handleApiResponse<void>(response);
  },

  // Get exit movements (Movkar) for a dispatch order
  async obtenerMovimientosSalida(secuencia: number): Promise<
    Array<{
      MVId: number;
      MVInvcaruniId: number;
      MVLote: number;
      MVCantidad: number;
      MVCostoPrecio: number;
      MVCostoSalida: number;
      invcaruni: {
        CKId: number;
        CKDescripcion: string;
      };
    }>
  > {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${secuencia}/movimientos-salida`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      },
    );

    const result = await handleApiResponse<{
      movimientos: Array<{
        MVId: number;
        MVInvcaruniId: number;
        MVLote: number;
        MVCantidad: number;
        MVCostoPrecio: number;
        MVCostoSalida: number;
        invcaruni: {
          CKId: number;
          CKDescripcion: string;
        };
      }>;
    }>(response);
    return result.movimientos;
  },

  // Update returned quantity for a dispatch order item (real-time update)
  async actualizarCantidadDevuelta(
    secuencia: number,
    itemId: number,
    DOUCantidadDevuelta: number,
  ): Promise<ServerDispatchOrder["dispatchOrderU"]> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${secuencia}/items/${itemId}/cantidad-devuelta`,
      {
        method: "PATCH",
        headers: await getAuthHeaders(),
        body: JSON.stringify({ DOUCantidadDevuelta }),
      },
    );

    const result = await handleApiResponse<{
      items: ServerDispatchOrder["dispatchOrderU"];
    }>(response);
    return result.items;
  },

  // Download dispatch order PDF
  async downloadDispatchOrderPDF(secuencia: number): Promise<void> {
    const session = await getSession();

    if (!session?.accessToken) {
      throw new Error("No active session");
    }

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${secuencia}/pdf`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      },
    );

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        message: "Error downloading PDF",
      }));
      throw new Error(error.message || "Error downloading PDF");
    }

    // Get the blob and trigger download
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dispatch-order-${secuencia}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  // Get available items for return
  async obtenerItemsDisponiblesParaDevolucion(secuencia: number): Promise<
    Array<{
      DOUId: number;
      producto: {
        CKId: number;
        CKDescripcion: string;
        grupo?: any;
        unidadDeMedida?: any;
      };
      lote: number;
      loteDocumento: string;
      cantidadOriginal: number;
      cantidadYaDevuelta: number;
      cantidadDisponible: number;
      precioUnitario: number;
      tieneImpuesto: boolean;
    }>
  > {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${secuencia}/devoluciones/items-disponibles`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      },
    );

    const result = await handleApiResponse<{
      items: Array<{
        DOUId: number;
        producto: {
          CKId: number;
          CKDescripcion: string;
          grupo?: any;
          unidadDeMedida?: any;
        };
        lote: number;
        loteDocumento: string;
        cantidadOriginal: number;
        cantidadYaDevuelta: number;
        cantidadDisponible: number;
        precioUnitario: number;
        tieneImpuesto: boolean;
      }>;
    }>(response);
    return result.items;
  },

  // Create returns
  async crearDevoluciones(
    secuencia: number,
    devoluciones: Array<{
      DOUId: number;
      DOUCantidad: number;
    }>,
  ): Promise<ServerDispatchOrder["dispatchOrderU"]> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${secuencia}/devoluciones`,
      {
        method: "POST",
        headers: await getAuthHeaders(),
        body: JSON.stringify({ devoluciones }),
      },
    );

    const result = await handleApiResponse<{
      items: ServerDispatchOrder["dispatchOrderU"];
    }>(response);
    return result.items;
  },

  // Annul dispatch order (EMITTED or DISPATCHED -> ANULATED)
  async anularDispatchOrder(
    secuencia: number,
    razonAnulacion?: string,
  ): Promise<ServerDispatchOrder> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${secuencia}/anular`,
      {
        method: "PATCH",
        headers: await getAuthHeaders(),
        body: JSON.stringify({ razonAnulacion }),
      },
    );

    const result = await handleApiResponse<{
      data: ServerDispatchOrder;
    }>(response);
    return result.data;
  },

  // Create invoice from dispatch order
  async crearFacturaDesdeDispatchOrder(
    dispatchOrderId: number,
    diasParaVencimiento: number,
    pago: TipoPago,
  ): Promise<{ FGOrgSecuencia: number }> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/facturas`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify({
        dispatchOrderId,
        diasParaVencimiento,
        pago,
      }),
    });

    const factura = await handleApiResponse<{
      FGOrgSecuencia: number;
      [key: string]: any;
    }>(response);
    return { FGOrgSecuencia: factura.FGOrgSecuencia };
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
  // Get status label in English
  obtenerEstadoLabel: (
    estado: "DRAFT" | "EMITTED" | "DISPATCHED" | "INVOICED" | "ANULATED",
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
      case "ANULATED":
        return "Anulated";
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
};

export default dispatchOrderApi;
