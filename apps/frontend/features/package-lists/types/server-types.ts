export type EstadoPackageList = "PENDING_INVOICE" | "INVOICED";

export interface ServerPackageListItem {
  PLUId: number;
  PLUNro: number;
  PLUInvcaruniId: number;
  PLUPurchaseOrderUId: number | null;
  PLUDescripcion: string;
  PLUCantidad: string | number;
  PLUMovkarId: number | null;
  invcaruni?: {
    CKId: number;
    CKDescripcion: string;
    unidadDeMedida?: { UMDescripcion?: string } | null;
  } | null;
}

export interface ServerPackageList {
  PLGId: number;
  PLGNro: string;
  PLGOrgSecuencia: number;
  PLGPurchaseOrderGId: number;
  PLGPayableInvoiceId: number | null;
  PLGEstado: EstadoPackageList;
  PLGFechaRecepcion: string;
  PLGObservaciones: string | null;
  purchaseOrderG?: {
    POGId: number;
    POGNro: number;
    POGOrgSecuencia: number;
    mproved?: { MPId: number; MPDescripcion: string } | null;
  } | null;
  payableInvoice?: {
    PIGId: number;
    PIGNro: number;
    PIGOrgSecuencia: number;
  } | null;
  packageListU?: ServerPackageListItem[];
}
