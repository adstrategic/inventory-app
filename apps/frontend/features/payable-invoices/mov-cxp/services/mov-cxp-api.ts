import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  PayablePaymentFormData,
  PayableDebitNoteFormData,
  PayableCreditNoteFormData,
} from "../schemas/mov-cxp-schema";
import type {
  ServerPayableInvoice,
  ServerMovimientoCXP,
} from "../../types/server-types";

const BASE = `${API_BASE_URL}/api/inventario/payable-invoices`;

// API functions for MovCXP (payable-invoice payments, credit & debit notes).
// Payable invoices are addressed by their org sequence (secuencia).
export const movCxpApi = {
  async registrarPago(
    secuencia: number,
    data: PayablePaymentFormData,
  ): Promise<ServerPayableInvoice> {
    const response = await apiFetch(`${BASE}/${secuencia}/pagos`, {
      method: "POST",
      body: JSON.stringify(data),
    });
    const result = await handleApiResponse<{
      payableInvoice: ServerPayableInvoice;
    }>(response);
    return result.payableInvoice;
  },

  async registrarNotaCredito(
    secuencia: number,
    data: PayableCreditNoteFormData,
  ): Promise<ServerPayableInvoice> {
    const response = await apiFetch(`${BASE}/${secuencia}/notas-credito`, {
      method: "POST",
      body: JSON.stringify(data),
    });
    const result = await handleApiResponse<{
      payableInvoice: ServerPayableInvoice;
    }>(response);
    return result.payableInvoice;
  },

  async registrarNotaDebito(
    secuencia: number,
    data: PayableDebitNoteFormData,
  ): Promise<ServerPayableInvoice> {
    const response = await apiFetch(`${BASE}/${secuencia}/notas-debito`, {
      method: "POST",
      body: JSON.stringify(data),
    });
    const result = await handleApiResponse<{
      payableInvoice: ServerPayableInvoice;
    }>(response);
    return result.payableInvoice;
  },

  async getMovimientos(secuencia: number): Promise<ServerMovimientoCXP[]> {
    const response = await apiFetch(`${BASE}/${secuencia}/movimientos`, {
      method: "GET",
    });
    return handleApiResponse<ServerMovimientoCXP[]>(response);
  },
};

export default movCxpApi;
