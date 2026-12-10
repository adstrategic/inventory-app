// features/facturas/services/factura-api.ts
import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  CreateFacturaData,
  UpdateFacturaData,
} from "../schemas/factura-schema";
import type {
  ServerFactura,
  ServerFacturasResponse,
  ServerNextNumberResponse,
  ServerCreateFacturaResponse,
  ServerUpdateFacturaResponse,
  ServerEmitFacturaResponse,
  EstadoFactura,
} from "../types/server-types";
import type { InternalCopy } from "@/lib/email-payload";

// API Functions
export const facturaApi = {
  // Get all facturas with pagination and filters
  async obtenerFacturas(params?: {
    page?: number;
    limit?: number;
    search?: string;
    estado?: EstadoFactura;
    clienteId?: number;
    vendedorId?: number;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<ServerFacturasResponse> {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.search) searchParams.set("search", params.search);
    if (params?.estado) searchParams.set("estado", params.estado);
    if (params?.clienteId)
      searchParams.set("clienteId", params.clienteId.toString());
    if (params?.vendedorId)
      searchParams.set("vendedorId", params.vendedorId.toString());
    if (params?.dateFrom) searchParams.set("dateFrom", params.dateFrom);
    if (params?.dateTo) searchParams.set("dateTo", params.dateTo);

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas?${searchParams}`,
      {
        method: "GET",
      },
    );

    return handleApiResponse<ServerFacturasResponse>(response);
  },

  // Get factura by sequence
  async obtenerFactura(secuencia: number): Promise<ServerFactura> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/${secuencia}`,
      {
        method: "GET",
      },
    );

    return handleApiResponse<ServerFactura>(response);
  },

  // Get next factura number
  async obtenerSiguienteNumero(): Promise<number> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/siguiente-numero`,
      {
        method: "GET",
      },
    );

    const result = await handleApiResponse<ServerNextNumberResponse>(response);
    return result.siguienteNumero;
  },

  // Create factura header only (DRAFT)
  async crearFacturaHeader(
    data: Omit<CreateFacturaData, "facturau">,
  ): Promise<ServerFactura> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/headers`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );

    const result = await handleApiResponse<{
      factura: ServerFactura;
    }>(response);
    return result.factura;
  },

  // Create new factura (DRAFT) - Legacy, kept for compatibility
  async crearFactura(
    data: CreateFacturaData,
  ): Promise<ServerCreateFacturaResponse> {
    const response = await apiFetch(`${API_BASE_URL}/api/inventario/facturas`, {
      method: "POST",
      body: JSON.stringify(data),
    });

    return handleApiResponse<ServerCreateFacturaResponse>(response);
  },

  // Update factura (DRAFT only)
  async actualizarFactura(
    id: number,
    data: UpdateFacturaData,
  ): Promise<ServerUpdateFacturaResponse> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      },
    );

    return handleApiResponse<ServerUpdateFacturaResponse>(response);
  },

  // Emit factura (DRAFT → EMITTED)
  async emitirFactura(
    id: number,
    data: UpdateFacturaData,
  ): Promise<ServerEmitFacturaResponse> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/${id}/emit`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      },
    );

    return handleApiResponse<ServerEmitFacturaResponse>(response);
  },

  // Delete factura (DRAFT only)
  async eliminarFactura(id: number): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/${id}`,
      {
        method: "DELETE",
      },
    );

    return handleApiResponse<void>(response);
  },

  async voidFactura(id: number, razonVoid?: string): Promise<ServerFactura> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/${id}/void`,
      {
        method: "PATCH",
        body: JSON.stringify({ razonVoid }),
      },
    );

    return handleApiResponse<ServerFactura>(response);
  },

  async unvoidFactura(
    id: number,
    razonUnvoid?: string,
  ): Promise<ServerFactura> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/${id}/unvoid`,
      {
        method: "PATCH",
        body: JSON.stringify({ razonUnvoid }),
      },
    );

    return handleApiResponse<ServerFactura>(response);
  },

  // Add item to factura
  // For manual invoices: only accepts 1 item from group 999, quantity is always 1
  async agregarFacturaItem(
    facturaId: number,
    itemData: {
      FUInvcaruniId: number;
      FUVrUnitario: number;
    },
  ): Promise<ServerFactura["facturau"]> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/${facturaId}/items`,
      {
        method: "POST",
        body: JSON.stringify(itemData),
      },
    );

    const result = await handleApiResponse<{
      items: ServerFactura["facturau"];
    }>(response);
    return result.items;
  },

  // Update factura item
  async actualizarFacturaItem(
    facturaId: number,
    itemId: number,
    updateData: {
      FUVrUnitario?: number;
    },
  ): Promise<ServerFactura["facturau"]> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/${facturaId}/items/${itemId}`,
      {
        method: "PUT",
        body: JSON.stringify(updateData),
      },
    );

    const result = await handleApiResponse<{
      items: ServerFactura["facturau"];
    }>(response);
    return result.items;
  },

  // Delete factura item
  async eliminarFacturaItem(facturaId: number, itemId: number): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/${facturaId}/items/${itemId}`,
      {
        method: "DELETE",
      },
    );

    return handleApiResponse<void>(response);
  },

  // Download factura PDF
  async downloadFacturaPDF(secuencia: number): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/${secuencia}/pdf`,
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
    a.download = `factura-${secuencia}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  // Download statement PDF for a client
  async downloadStatementPDF(clienteId: number): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/statement/pdf?clienteId=${clienteId}`,
      {
        method: "GET",
      },
    );

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        message: "Error downloading statement PDF",
      }));
      throw new Error(error.message || "Error downloading statement PDF");
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `statement-${clienteId}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  // Resend an invoice PDF to the emails chosen by the user (one separate email each)
  async resendInvoice(
    secuencia: number,
    emails: string[],
    internalCopies: InternalCopy[] = [],
  ): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/${secuencia}/resend`,
      { method: "POST", body: JSON.stringify({ emails, internalCopies }) },
    );
    return handleApiResponse<void>(response);
  },

  // Send statement by email for a client
  async enviarStatement(clienteId: number, email: string): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/statement/send`,
      {
        method: "POST",
        body: JSON.stringify({ clienteId, email }),
      },
    );

    return handleApiResponse<void>(response);
  },

  // Clients eligible for statement send: outstanding balance + at least one OVERDUE invoice
  async obtenerClienteIdsConSaldoPendiente(): Promise<number[]> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/statement/clients-with-outstanding`,
      {
        method: "GET",
      },
    );
    const result = await handleApiResponse<{ clienteIds: number[] }>(response);
    return result.clienteIds;
  },

  // Get per-organization reminder config (currently: statement scheduled reminders)
  async getReminderConfig(): Promise<{
    statementRemindersEnabled: boolean;
    statementClientScope: "overdue" | "balance";
  }> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/reminder-config`,
      {
        method: "GET",
      },
    );
    return handleApiResponse<{
      statementRemindersEnabled: boolean;
      statementClientScope: "overdue" | "balance";
    }>(response);
  },

  // Update per-organization reminder config
  async updateReminderConfig(patch: {
    statementRemindersEnabled?: boolean;
    statementClientScope?: "overdue" | "balance";
  }): Promise<{
    statementRemindersEnabled: boolean;
    statementClientScope: "overdue" | "balance";
  }> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/reminder-config`,
      {
        method: "PATCH",
        body: JSON.stringify(patch),
      },
    );
    return handleApiResponse<{
      statementRemindersEnabled: boolean;
      statementClientScope: "overdue" | "balance";
    }>(response);
  },
};

// Hook helpers for React Query keys
export const useFacturaQueries = () => {
  return {
    keys: {
      all: ["facturas"] as const,
      lists: () => [...useFacturaQueries().keys.all, "list"] as const,
      list: (params?: {
        page?: number;
        estado?: EstadoFactura;
        clienteId?: number;
        vendedorId?: number;
        search?: string;
        dateFrom?: string;
        dateTo?: string;
      }) => [...useFacturaQueries().keys.lists(), params] as const,
      details: () => [...useFacturaQueries().keys.all, "detail"] as const,
      detail: (secuencia: number) =>
        [...useFacturaQueries().keys.details(), secuencia] as const,
      siguienteNumero: () =>
        [...useFacturaQueries().keys.all, "siguienteNumero"] as const,
      statementOutstandingClients: () =>
        [
          ...useFacturaQueries().keys.all,
          "statement",
          "clients-with-outstanding",
        ] as const,
      reminderConfig: () =>
        [...useFacturaQueries().keys.all, "reminder-config"] as const,
    },
  };
};

// Utility functions
export const facturaUtils = {
  // Get status label in English
  // obtenerEstadoLabel: (
  //   estado: EstadoFactura
  // ): string => {
  //   switch (estado) {
  //     case EstadoFactura.ACTIVE:
  //       return "Active";
  //     case EstadoFactura.PAID:
  //       return "Paid";
  //     case EstadoFactura.OVERDUE:
  //       return "Overdue";
  //     case EstadoFactura.ANULATED:
  //       return "Anulated";
  //     default:
  //       return estado;
  //   }
  // },

  // Get payment type label
  obtenerTipoPagoLabel: (
    tipo:
      | "CONTADO"
      | "CANJE"
      | "CREDITO"
      | "WALLET"
      | "CREDIT_CARD"
      | "TRANSFER"
      | "CHECK",
  ): string => {
    if (tipo === "CONTADO") return "Cash";
    if (tipo === "CANJE") return "Exchange";
    if (tipo === "CREDITO") return "Credit";
    if (tipo === "WALLET") return "Digital Wallet";
    if (tipo === "CREDIT_CARD") return "Credit Card";
    if (tipo === "TRANSFER") return "Bank Transfer";
    if (tipo === "CHECK") return "Check";
    return "Unknown";
  },

  // Calculate factura total from items
  calcularTotalFactura: (factura: ServerFactura): number => {
    if (!factura.facturau || factura.facturau.length === 0) return 0;

    return factura.facturau.reduce((total, item) => {
      // Use calculated values from server
      return total + Number(item.FUVrBruto);
    }, 0);
  },
};

export default facturaApi;
