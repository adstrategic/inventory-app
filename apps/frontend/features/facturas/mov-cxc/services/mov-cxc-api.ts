import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  PaymentFormData,
  DebitNoteFormData,
  CreditNoteFormData,
  CreditNoteWithReturnFormData,
} from "../schemas/mov-cxc-schema";
import type { ServerFactura } from "../../types/server-types";


// Function helper to get headers with authentication

// API Functions for MovCXC
export const movCxcApi = {
  // Register a payment for an invoice
  async registrarPago(
    facturaId: number,
    data: PaymentFormData
  ): Promise<ServerFactura> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/${facturaId}/pagos`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );

    const result = await handleApiResponse<ServerFactura>(response);
    return result;
  },

  // Register a debit note for an invoice
  async registrarNotaDebito(
    facturaId: number,
    data: DebitNoteFormData
  ): Promise<ServerFactura> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/${facturaId}/notas-debito`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );

    const result = await handleApiResponse<ServerFactura>(response);
    return result;
  },

  // Register a simple credit note
  async registrarNotaCredito(
    facturaId: number,
    data: CreditNoteFormData
  ): Promise<ServerFactura> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/${facturaId}/notas-credito`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
    return await handleApiResponse<ServerFactura>(response);
  },

  // Get available items for return
  async obtenerItemsFacturaParaDevolucion(
    facturaId: number
  ): Promise<
    Array<{
      FUId: number;
      producto: {
        CKId: number;
        CKDescripcion: string;
        grupo?: any;
        unidadDeMedida?: any;
      };
      lote: string;
      cantidadOriginal: number;
      cantidadYaDevuelta: number;
      cantidadDisponible: number;
      precioUnitario: number;
      tieneImpuesto: boolean;
    }>
  > {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/${facturaId}/items-disponibles-devolucion`,
      {
        method: "GET",
      }
    );
    return await handleApiResponse<
      Array<{
        FUId: number;
        producto: {
          CKId: number;
          CKDescripcion: string;
          grupo?: any;
          unidadDeMedida?: any;
        };
        lote: string;
        cantidadOriginal: number;
        cantidadYaDevuelta: number;
        cantidadDisponible: number;
        precioUnitario: number;
        tieneImpuesto: boolean;
      }>
    >(response);
  },

  // Register credit note with inventory return
  async registrarNotaCreditoConDevolucion(
    facturaId: number,
    data: CreditNoteWithReturnFormData
  ): Promise<ServerFactura> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/facturas/${facturaId}/notas-credito-con-devolucion`,
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
    return await handleApiResponse<ServerFactura>(response);
  },
};

export default movCxcApi;
