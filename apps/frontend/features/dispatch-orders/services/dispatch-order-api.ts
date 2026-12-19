import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
// features/dispatch-orders/services/dispatch-order-api.ts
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
import { issueEmailBody, type InternalCopy } from "@/lib/email-payload";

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

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders?${searchParams}`,
      {
        method: "GET",
      },
    );

    return handleApiResponse<ServerDispatchOrdersResponse>(response);
  },

  // Get dispatch order by sequence
  async obtenerDispatchOrder(secuencia: number): Promise<ServerDispatchOrder> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${secuencia}`,
      {
        method: "GET",
      },
    );

    return handleApiResponse<ServerDispatchOrder>(response);
  },

  // Get next dispatch order number
  async obtenerSiguienteNumero(): Promise<number> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/siguiente-numero`,
      {
        method: "GET",
      },
    );

    const result = await handleApiResponse<ServerNextNumberResponse>(response);
    return result.siguienteNumero;
  },

  // Create dispatch order header only (DRAFT)
  async crearDispatchOrderHeader(
    data: Omit<CreateDispatchOrderData, "dispatchOrderU">,
  ): Promise<ServerDispatchOrder> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/headers`,
      {
        method: "POST",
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
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      },
    );

    return handleApiResponse<ServerUpdateDispatchOrderResponse>(response);
  },

  // Emit dispatch order (DRAFT → EMITTED)
  async emitirDispatchOrder(
    id: number,
    data: UpdateDispatchOrderData,
    emails?: string[],
    sendEmail = true,
  ): Promise<ServerEmitDispatchOrderResponse> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${id}/emit`,
      {
        method: "PATCH",
        body: JSON.stringify({ ...data, ...issueEmailBody(emails, sendEmail) }),
      },
    );

    return handleApiResponse<ServerEmitDispatchOrderResponse>(response);
  },

  // Delete dispatch order (DRAFT only)
  async eliminarDispatchOrder(id: number): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${id}`,
      {
        method: "DELETE",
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
      DOULote: string | null;
      DOUNroDocumento: string | null;
      DOUModoSalida: "MANUAL" | "AUTOMATICO";
      DOUReservar?: boolean;
    },
  ): Promise<ServerDispatchOrder["dispatchOrderU"]> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${orderId}/items`,
      {
        method: "POST",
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
      DOUPallets?: number | null;
      DOUTieneImpuesto?: boolean;
      DOULote?: string | null;
      DOUNroDocumento?: string | null;
      DOUDetalle?: string;
      DOUDispatchAsInvcaruniId?: number | null;
      DOUReservar?: boolean;
    },
  ): Promise<{
    items: ServerDispatchOrder["dispatchOrderU"];
    warnings?: Array<{ field: string; message: string; type: string }>;
  }> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${orderId}/items/${itemId}`,
      {
        method: "PUT",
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
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${orderId}/items/${itemId}`,
      {
        method: "DELETE",
      },
    );

    return handleApiResponse<void>(response);
  },

  // Update returned quantity for a dispatch order item (real-time update)
  async actualizarCantidadDevuelta(
    secuencia: number,
    itemId: number,
    DOUCantidadDevuelta: number,
  ): Promise<ServerDispatchOrder["dispatchOrderU"]> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${secuencia}/items/${itemId}/cantidad-devuelta`,
      {
        method: "PATCH",
        body: JSON.stringify({ DOUCantidadDevuelta }),
      },
    );

    const result = await handleApiResponse<{
      items: ServerDispatchOrder["dispatchOrderU"];
    }>(response);
    return result.items;
  },

  // Download dispatch order PDF. `variant` picks the warehouse copy (annotated with
  // dispatch-as substitutions) or the client copy (merged, substitutions hidden).
  async downloadDispatchOrderPDF(
    secuencia: number,
    variant: "warehouse" | "client" = "client",
  ): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${secuencia}/pdf?variant=${variant}`,
      {
        method: "GET",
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
    a.download = `dispatch-order-${secuencia}${
      variant === "client" ? "-client" : ""
    }.pdf`;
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
        CKPesoPromedioKg?: number;
        grupo?: any;
        unidadDeMedida?: any;
      };
      lote: string;
      loteDocumento: string;
      cantidadOriginal: number;
      cantidadYaDevuelta: number;
      cantidadDisponible: number;
      precioUnitario: number;
      tieneImpuesto: boolean;
    }>
  > {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${secuencia}/devoluciones/items-disponibles`,
      {
        method: "GET",
      },
    );

    const result = await handleApiResponse<{
      items: Array<{
        DOUId: number;
        producto: {
          CKId: number;
          CKDescripcion: string;
          CKPesoPromedioKg?: number;
          grupo?: any;
          unidadDeMedida?: any;
        };
        lote: string;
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
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${secuencia}/devoluciones`,
      {
        method: "POST",
        body: JSON.stringify({ devoluciones }),
      },
    );

    const result = await handleApiResponse<{
      items: ServerDispatchOrder["dispatchOrderU"];
    }>(response);
    return result.items;
  },

  // Resend the dispatch order document (client copy) to the emails chosen by the user
  async resendDispatchOrder(
    secuencia: number,
    emails: string[],
    internalCopies: InternalCopy[] = [],
  ): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${secuencia}/resend`,
      { method: "POST", body: JSON.stringify({ emails, internalCopies }) },
    );
    return handleApiResponse<void>(response);
  },

  // Regenerate emitted dispatch PDF and notify warehouse + client (EMITTED + flag only)
  // sendEmail false: the client is not emailed; the warehouse still is.
  async regenerarPdfEmitidoDispatchOrder(
    secuencia: number,
    emails?: string[],
    sendEmail = true,
  ): Promise<ServerDispatchOrder> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${secuencia}/regenerate-emitted-pdf`,
      {
        method: "POST",
        body: JSON.stringify(
          !sendEmail
            ? { sendEmail: false }
            : emails?.length
              ? { emails }
              : {},
        ),
      },
    );

    const result = await handleApiResponse<{
      message: string;
      dispatchOrder: ServerDispatchOrder;
    }>(response);
    return result.dispatchOrder;
  },

  // Void dispatch order (EMITTED or DISPATCHED -> VOIDED)
  async anularDispatchOrder(
    secuencia: number,
    razonAnulacion?: string,
  ): Promise<ServerDispatchOrder> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/dispatch-orders/${secuencia}/anular`,
      {
        method: "PATCH",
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
    emails?: string[],
    sendEmail = true,
  ): Promise<{ FGOrgSecuencia: number }> {
    const response = await apiFetch(`${API_BASE_URL}/api/inventario/facturas`, {
      method: "POST",
      body: JSON.stringify({
        dispatchOrderId,
        diasParaVencimiento,
        pago,
        ...issueEmailBody(emails, sendEmail),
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
    estado: "DRAFT" | "EMITTED" | "DISPATCHED" | "INVOICED" | "VOIDED",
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
      case "VOIDED":
        return "Voided";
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
