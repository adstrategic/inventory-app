import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  ServerPurchaseOrder,
  ServerPurchaseOrdersResponse,
  ServerPurchaseOrderItem,
  ServerMainPurchaseOrdersResponse,
  EstadoPurchaseOrder,
} from "../types/server-types";
import { issueEmailBody, type InternalCopy } from "@/lib/email-payload";

const BASE = `${API_BASE_URL}/api/inventario/purchase-orders`;

export interface CreatePurchaseOrderHeaderData {
  POGProveedorId: number;
  POGTipo: "MAIN" | "SECONDARY";
  POGParentPurchaseOrderId?: number | null;
  POGCorreo1: string;
  POGCorreo2?: string | null;
  POGTelefono1?: string | null;
  POGCiudadId?: number | null;
  POGContacto?: string | null;
  POGObservaciones?: string | null;
  POGFechaCreado: string;
  // Negotiated terms printed on the purchase order PDF — all free text.
  POGFechaEnvio?: string | null;
  POGTerminosPago?: string | null;
  POGTerminoVenta?: string | null;
  POGTerminosNegociacion?: string | null;
}

export interface PurchaseOrderItemData {
  POUInvcaruniId?: number | null;
  POUCatalogoGastosId?: number | null;
  POUDescripcion?: string;
  POUCantidad?: number | null;
  POUValorUnitario?: number | null;
}

export const purchaseOrderApi = {
  async list(params?: {
    page?: number;
    search?: string;
    estado?: EstadoPurchaseOrder;
    /** Excludes one status; ignored when `estado` pins a specific one. */
    estadoExcluido?: EstadoPurchaseOrder;
    tipo?: "MAIN" | "SECONDARY";
    proveedorId?: number;
  }): Promise<ServerPurchaseOrdersResponse> {
    const sp = new URLSearchParams();
    if (params?.page) sp.set("page", String(params.page));
    if (params?.search) sp.set("search", params.search);
    if (params?.estado) sp.set("estado", params.estado);
    if (params?.estadoExcluido)
      sp.set("estadoExcluido", params.estadoExcluido);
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

  async issue(
    secuencia: number,
    emails?: string[],
    sendEmail = true,
  ): Promise<ServerPurchaseOrder> {
    const response = await apiFetch(`${BASE}/${secuencia}/issue`, {
      method: "PATCH",
      body: JSON.stringify(issueEmailBody(emails, sendEmail)),
    });
    const result = await handleApiResponse<{
      purchaseOrder: ServerPurchaseOrder;
    }>(response);
    return result.purchaseOrder;
  },

  // Re-generates the PDF from the current items and re-sends it to the
  // supplier through the same outbox path as the initial issue.
  async reissue(
    secuencia: number,
    emails?: string[],
    sendEmail = true,
  ): Promise<ServerPurchaseOrder> {
    const response = await apiFetch(`${BASE}/${secuencia}/reissue`, {
      method: "PATCH",
      body: JSON.stringify(issueEmailBody(emails, sendEmail)),
    });
    const result = await handleApiResponse<{
      purchaseOrder: ServerPurchaseOrder;
    }>(response);
    return result.purchaseOrder;
  },

  // Voids an issued order; emails the supplier only when asked to.
  async void(
    secuencia: number,
    data:
      | { sendEmail: true; emails: string[]; message: string }
      | { sendEmail: false },
  ): Promise<ServerPurchaseOrder> {
    const response = await apiFetch(`${BASE}/${secuencia}/void`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
    const result = await handleApiResponse<{
      purchaseOrder: ServerPurchaseOrder;
    }>(response);
    return result.purchaseOrder;
  },

  // Resends the issued PDF to the emails chosen by the user, with optional internal BCC copies.
  async resend(
    secuencia: number,
    emails: string[],
    internalCopies: InternalCopy[] = [],
  ): Promise<void> {
    const response = await apiFetch(`${BASE}/${secuencia}/resend`, {
      method: "POST",
      body: JSON.stringify({ emails, internalCopies }),
    });
    return handleApiResponse<void>(response);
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

// React Query key factory — mirrors dispatch-orders/services (useDispatchOrderQueries).
export function usePurchaseOrderQueries() {
  const all = ["purchaseOrders"] as const;
  const lists = () => [...all, "list"] as const;
  const details = () => [...all, "detail"] as const;
  return {
    keys: {
      all,
      lists,
      list: (params?: {
        page?: number;
        search?: string;
        estado?: EstadoPurchaseOrder;
        tipo?: "MAIN" | "SECONDARY";
        proveedorId?: number;
      }) => [...lists(), params] as const,
      details,
      detail: (secuencia: number) => [...details(), secuencia] as const,
      mainOrders: (search?: string) =>
        [...all, "main-orders", search] as const,
      siguienteNumero: () => [...all, "siguienteNumero"] as const,
    },
  };
}

const toNumber = (value: string | number | null | undefined): number => {
  const n = typeof value === "string" ? Number(value) : (value ?? 0);
  return Number.isFinite(n) ? (n as number) : 0;
};

const round2 = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

/** The price fields of a PO line the amount helpers read. */
type PricedLine = Pick<ServerPurchaseOrderItem, "POUCantidad" | "POUValorUnitario"> &
  Partial<
    Pick<ServerPurchaseOrderItem, "POUValorUnitarioAcordado" | "payableInvoiceU">
  >;

export interface ItemReceipt {
  ordered: number;
  arrived: number;
  remaining: number;
}

/** Negotiation term for an order agreed without a price yet. */
export const OPEN_PRICE_TERM = "Open Price";

export const purchaseOrderUtils = {
  /**
   * True when the order's negotiation terms say "Open Price" (any case or
   * spacing): its lines may carry no price, print as "-" and can still be
   * received. Mirrors isOpenPriceTerm on the backend.
   */
  isOpenPrice: (terms?: string | null): boolean =>
    (terms ?? "").trim().toLowerCase() === OPEN_PRICE_TERM.toLowerCase(),

  /** True when any line has no unit price, so the order's total is unknown. */
  hasUnpricedItems: (items?: PricedLine[] | null): boolean =>
    (items ?? []).some((item) => item.POUValorUnitario == null),

  estadoLabel: (estado: EstadoPurchaseOrder): string =>
    ({ DRAFT: "Draft", ISSUED: "Issued", VOIDED: "Voided" })[estado],
  /** Badge styling per status; voided matches the other voided documents. */
  estadoBadge: (
    estado: EstadoPurchaseOrder,
  ): { variant: "default" | "secondary"; className?: string } => {
    if (estado === "VOIDED") {
      return { variant: "secondary", className: "bg-gray-600 text-white" };
    }
    return { variant: estado === "ISSUED" ? "default" : "secondary" };
  },
  tipoLabel: (tipo: "MAIN" | "SECONDARY"): string =>
    tipo === "MAIN" ? "Main" : "Secondary",

  /**
   * Amount of a line: quantity × unit price. SECONDARY service lines carry no
   * quantity, so the price alone is the amount. Once a MAIN line is invoiced
   * the amount is what was billed plus the quantity still to be invoiced at the
   * current price — the same rule the PDF prints, row by row, on the backend
   * (buildPurchaseOrderRows).
   */
  lineAmount: (item: PricedLine): number => {
    if (item.POUCantidad == null) return toNumber(item.POUValorUnitario);
    const ordered = toNumber(item.POUCantidad);
    const price = toNumber(item.POUValorUnitario);
    const invoiced = item.payableInvoiceU ?? [];
    if (invoiced.length === 0) return ordered * price;
    const invoicedQuantity = invoiced.reduce(
      (sum, line) => sum + toNumber(line.PIUCantidadRecibida),
      0,
    );
    const invoicedAmount = invoiced.reduce(
      (sum, line) => sum + toNumber(line.PIUVrNeto),
      0,
    );
    const pending = round2(ordered - invoicedQuantity);
    return round2(invoicedAmount + (pending > 0 ? pending * price : 0));
  },

  /** Total of a purchase order at its current (invoiced, once billed) prices. */
  itemsTotal: (items?: PricedLine[] | null): number =>
    (items ?? []).reduce(
      (sum, item) => sum + purchaseOrderUtils.lineAmount(item),
      0,
    ),

  /** The originally agreed price, when an invoice billed a different one. */
  agreedPrice: (item: PricedLine): number | null =>
    item.POUValorUnitarioAcordado == null
      ? null
      : toNumber(item.POUValorUnitarioAcordado),

  /** What the line came to at the agreed price, before any invoice. */
  agreedLineAmount: (item: PricedLine): number => {
    const price =
      purchaseOrderUtils.agreedPrice(item) ?? toNumber(item.POUValorUnitario);
    const quantity = item.POUCantidad == null ? 1 : toNumber(item.POUCantidad);
    return round2(quantity * price);
  },

  /** Total of a purchase order at the prices originally agreed. */
  agreedItemsTotal: (items?: PricedLine[] | null): number =>
    (items ?? []).reduce(
      (sum, item) => sum + purchaseOrderUtils.agreedLineAmount(item),
      0,
    ),

  /** True when any line was invoiced at a price other than the agreed one. */
  hasPriceChange: (items?: PricedLine[] | null): boolean =>
    (items ?? []).some((item) => item.POUValorUnitarioAcordado != null),

  /**
   * Invoiced quantities grouped by price, with the invoices behind each — the
   * breakdown shown under a line billed at several prices.
   */
  invoicedBreakdown: (
    item: PricedLine,
  ): Array<{ quantity: number; unitPrice: number; invoiceNumbers: number[] }> => {
    const groups = new Map<
      number,
      { quantity: number; unitPrice: number; invoiceNumbers: number[] }
    >();
    for (const line of item.payableInvoiceU ?? []) {
      const unitPrice = round2(toNumber(line.PIUVrUnitario));
      const group = groups.get(unitPrice) ?? {
        quantity: 0,
        unitPrice,
        invoiceNumbers: [],
      };
      group.quantity = round2(
        group.quantity + toNumber(line.PIUCantidadRecibida),
      );
      if (!group.invoiceNumbers.includes(line.payableInvoice.PIGNro)) {
        group.invoiceNumbers.push(line.payableInvoice.PIGNro);
      }
      groups.set(unitPrice, group);
    }
    return Array.from(groups.values());
  },

  /**
   * Rolls up how much of each PO line has physically arrived across every
   * package list. `arrived` is the sum of received quantities linked back to the
   * line (`PLUPurchaseOrderUId`); `remaining = ordered - arrived`. Over-receiving
   * is intentionally allowed on the backend, so `remaining` can be negative.
   */
  computeItemReceipts: (po?: ServerPurchaseOrder | null): Map<number, ItemReceipt> => {
    const receipts = new Map<number, ItemReceipt>();
    if (!po) return receipts;

    const arrivedByItem = new Map<number, number>();
    for (const pl of po.packageLists ?? []) {
      for (const line of pl.packageListU ?? []) {
        if (line.PLUPurchaseOrderUId == null) continue;
        arrivedByItem.set(
          line.PLUPurchaseOrderUId,
          (arrivedByItem.get(line.PLUPurchaseOrderUId) ?? 0) +
            toNumber(line.PLUCantidad),
        );
      }
    }

    for (const item of po.purchaseOrderU ?? []) {
      const ordered = toNumber(item.POUCantidad);
      const arrived = arrivedByItem.get(item.POUId) ?? 0;
      receipts.set(item.POUId, {
        ordered,
        arrived,
        remaining: ordered - arrived,
      });
    }
    return receipts;
  },
};

export default purchaseOrderApi;
