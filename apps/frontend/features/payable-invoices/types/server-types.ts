export type EstadoPayableInvoice = "ACTIVE" | "PAID" | "VOIDED";

/** What a mov_cxp row represents. Mirrors the backend MovCXPType enum. */
export enum MovCXPType {
  PAYMENT = "PAYMENT",
  CREDIT_NOTE = "CREDIT_NOTE",
  DEBIT_NOTE = "DEBIT_NOTE",
}

export interface ServerCoveredPurchaseOrder {
  PPOId: number;
  PPOPurchaseOrderGId: number;
  purchaseOrderG?: {
    POGId: number;
    POGOrgSecuencia: number;
    POGNro: number;
    POGTipo: "MAIN" | "SECONDARY";
    mproved?: { MPId: number; MPDescripcion: string } | null;
  } | null;
}

export interface ServerInvoicePackageList {
  PLGId: number;
  PLGNro: string;
  PLGOrgSecuencia: number;
  PLGFechaRecepcion: string;
  purchaseOrderG?: {
    POGId: number;
    POGOrgSecuencia: number;
    POGNro: number;
  } | null;
}

export interface ServerPayableInvoiceItem {
  PIUId: number;
  PIUNro: number;
  PIUInvcaruniId: number | null;
  PIUDescripcion: string;
  PIUCantidadPedida: string | number | null;
  PIUCantidadRecibida: string | number | null;
  PIUVrUnitario: string | number;
  PIUVrNeto: string | number;
  PIUVrBruto: string | number;
  PIUMovkarId: number | null;
  PIUPackageListUId: number | null;
  invcaruni?: { CKId: number; CKDescripcion: string } | null;
  packageListU?: {
    PLUId: number;
    packageListG?: ServerInvoicePackageList | null;
  } | null;
}

export interface ServerPayableInvoice {
  PIGId: number;
  PIGOrgSecuencia: number;
  PIGNro: number;
  PIGNroFactura: string | null;
  PIGProveedorId: number;
  // Direct PO link (SECONDARY invoices); null for package-list (MAIN) invoices.
  PIGPurchaseOrderGId: number | null;
  PIGValorTotalNeto: string | number;
  /** PIGValorTotalNeto - credit notes + debit notes. */
  PIGValorTotalAjustado: string | number;
  PIGValorTotalBruto: string | number;
  PIGTotalIVA: string | number;
  PIGSaldo: string | number;
  PIGEstado: EstadoPayableInvoice;
  PIGFechaCreado: string;
  PIGFechaVencimiento: string | null;
  mproved?: { MPId: number; MPDescripcion: string } | null;
  purchaseOrderG?: {
    POGOrgSecuencia: number;
    POGNro: number;
    POGTipo: "MAIN" | "SECONDARY";
  } | null;
  purchaseOrders?: ServerCoveredPurchaseOrder[];
  packageLists?: ServerInvoicePackageList[];
  payableInvoiceU?: ServerPayableInvoiceItem[];
}

// CXP movements: payments, credit notes, debit notes.
export interface ServerMovimientoCXP {
  MCPId: number;
  MCPNro: number;
  MCPNroDocumento: string;
  MCPDescripcion: string;
  MCPValor: string | number;
  MCPTipoPago: string;
  MCPFecha: string;
  MCPSecuencia: number;
  creadoOModificado: string;
  MCPMovementType: MovCXPType;
}

export interface ServerPayableInvoicesResponse {
  data: ServerPayableInvoice[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

// Eligible purchase orders for the "register invoice" flow: MAIN + ISSUED with
// at least one PENDING_INVOICE package list (with its items, for pricing).
export interface ServerEligiblePackageListItem {
  PLUId: number;
  PLUNro: number;
  PLUInvcaruniId: number;
  PLUDescripcion: string;
  PLUCantidad: string | number;
  /**
   * Unit cost the goods actually entered inventory at, read from the reception's
   * kardex entry. The invoice defaults to it; typing anything else is what
   * triggers a recalculation. Legacy zero-cost receptions report 0.
   */
  receptionPrice: number;
  invcaruni?: {
    CKId: number;
    CKDescripcion: string;
    unidadDeMedida?: { UMDescripcion?: string } | null;
  } | null;
  purchaseOrderU?: {
    POUId: number;
    POUValorUnitario: string | number | null;
  } | null;
}

export interface ServerEligiblePackageList {
  PLGId: number;
  PLGNro: string;
  PLGOrgSecuencia: number;
  PLGFechaRecepcion: string;
  PLGObservaciones: string | null;
  /**
   * Accounting period the reception's kardex entries live in. When it is behind
   * the active period, a price difference is recognised in the active period
   * instead of retroactively.
   */
  entryPeriod: { mes: number; ano: number } | null;
  packageListU: ServerEligiblePackageListItem[];
}

export interface ServerEligiblePurchaseOrder {
  POGId: number;
  POGOrgSecuencia: number;
  POGNro: number;
  POGProveedorId: number;
  mproved?: { MPId: number; MPDescripcion: string } | null;
  packageLists: ServerEligiblePackageList[];
}
