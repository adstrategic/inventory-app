export type EstadoPurchaseOrder = "DRAFT" | "ISSUED" | "VOIDED";
export type TipoPurchaseOrder = "MAIN" | "SECONDARY";

export interface ServerProveedor {
  MPId: number;
  MPNro?: string;
  MPDescripcion: string;
  MPCorreo1: string;
  MPCorreo2: string | null;
  MPTelefono1: string;
  MPDireccion?: string;
  MPCiudadId?: number;
  ciudad?: {
    id: number;
    nombre?: string;
    estado?: {
      id: number;
      nombre?: string;
      pais?: { id: number; nombre?: string };
    };
  } | null;
}

export interface ServerPurchaseOrderItemInvoiceLine {
  PIUId: number;
  /** Null on SECONDARY service lines. */
  PIUCantidadRecibida: string | number | null;
  PIUVrUnitario: string | number;
  PIUVrNeto: string | number;
  payableInvoice: { PIGNro: number; PIGOrgSecuencia: number };
}

export interface ServerPurchaseOrderItem {
  POUId: number;
  POUNro: number;
  POUInvcaruniId: number | null;
  POUCatalogoGastosId: number | null;
  POUDescripcion: string;
  POUCantidad: string | number | null;
  /** Current price: the negotiated one, then the invoiced one once billed. */
  POUValorUnitario: string | number | null;
  /**
   * Price originally agreed, set when an invoice billed the line at a different
   * price. System-only note — never printed on the PDF.
   */
  POUValorUnitarioAcordado?: string | number | null;
  /** Invoice lines (non-voided) billing this PO line. */
  payableInvoiceU?: ServerPurchaseOrderItemInvoiceLine[];
  invcaruni?: {
    CKId: number;
    CKDescripcion: string;
    unidadDeMedida?: { UMDescripcion?: string } | null;
  } | null;
  catalogoGastos?: {
    CGId: number;
    CGOrgSecuencia: number;
    CGDescripcion: string;
    CGPrecioPublico: string | number;
  } | null;
}

export type EstadoPackageList = "PENDING_INVOICE" | "INVOICED";

export interface ServerPurchaseOrderPackageListItem {
  PLUId: number;
  PLUNro: number;
  PLUInvcaruniId: number;
  PLUPurchaseOrderUId: number | null;
  PLUDescripcion: string;
  PLUCantidad: string | number;
}

export interface ServerPurchaseOrderPackageList {
  PLGId: number;
  PLGNro: string;
  PLGOrgSecuencia: number;
  PLGEstado: EstadoPackageList;
  PLGFechaRecepcion: string;
  PLGObservaciones: string | null;
  packageListU?: ServerPurchaseOrderPackageListItem[];
  payableInvoice?: {
    PIGId: number;
    PIGNro: number;
    PIGOrgSecuencia: number;
  } | null;
}

export interface ServerPurchaseOrder {
  POGId: number;
  POGOrgSecuencia: number;
  POGNro: number;
  POGTipo: TipoPurchaseOrder;
  POGParentPurchaseOrderId: number | null;
  POGProveedorId: number;
  POGCiudadId: number | null;
  POGCorreo1: string;
  POGCorreo2: string | null;
  POGTelefono1: string | null;
  POGEstado: EstadoPurchaseOrder;
  POGFechaCreado: string;
  POGFechaEmision: string | null;
  POGContacto: string | null;
  POGObservaciones: string | null;
  // Negotiated terms printed on the purchase order PDF — all free text.
  POGFechaEnvio: string | null;
  POGTerminosPago: string | null;
  POGTerminoVenta: string | null;
  POGTerminosNegociacion: string | null;
  mproved?: ServerProveedor | null;
  parent?: ServerPurchaseOrder | null;
  // Secondary orders (freight, customs...) attached to this MAIN order.
  children?: ServerPurchaseOrder[];
  purchaseOrderU?: ServerPurchaseOrderItem[];
  // Direct invoices (SECONDARY orders). MAIN orders link to invoices through
  // their package lists.
  payableInvoices?: {
    PIGId: number;
    PIGNro?: number;
    PIGOrgSecuencia: number;
    PIGEstado: "ACTIVE" | "PAID" | "VOIDED";
  }[];
  packageLists?: ServerPurchaseOrderPackageList[];
}

export interface ServerPurchaseOrdersResponse {
  data: ServerPurchaseOrder[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface ServerMainPurchaseOrdersResponse {
  data: ServerPurchaseOrder[];
}
