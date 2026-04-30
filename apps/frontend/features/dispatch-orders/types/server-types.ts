// Types for what the server actually returns (Prisma responses)

import type { Cliente } from "@/features/clients";
import type { Vendedor } from "@/features/vendedores";
import type { Ciudad } from "@/lib/api/geography";
import type { Producto } from "@/features/products";
import type { TipoPropositoMovkar } from "@/features/movement-types";
import type {
  DispatchOrderItem,
  CreateDispatchOrderData,
} from "../schemas/dispatch-order-schema";

/**
 * Server response for a dispatch order item
 * This matches what Prisma returns from dispatchOrderU table
 * Extends DispatchOrderItem from schema to keep types in sync
 */
export interface ServerDispatchOrderItem extends DispatchOrderItem {
  // Server-specific fields (not in form schema)
  DOUId: number;
  DOUOrganizacionId: string;
  DOUDispatchOrderGId: number;
  DOUNro: number;
  // Server returns calculated values instead of unit price
  DOUVrNeto: number;
  DOUVrBruto: number;
  DOUPesoTotalKg: number;
  DOUDetalle: string;
  DOUReservado: boolean;
  DOUCantidadDevuelta: number; // Returned quantity
  creadoOModificado: string;
  DOULote: number | null; // From DispatchOrderItem
  DOUNroDocumento: string | null; // Document number for lot lookup
  DOUModoSalida: "MANUAL" | "AUTOMATICO"; // Mode when item was created
  usuario: string;
  // Explicitly show inherited field for clarity
  // Relations
  invcaruni?: Producto;
  tipoMovimiento?: {
    TId: number;
    TProposito: TipoPropositoMovkar | null;
    TDescripcion: string;
    TTipo: number;
  };
}

/**
 * Server response for a dispatch order
 * This matches what Prisma returns from dispatchOrderG table
 * Extends CreateDispatchOrderData from schema to keep types in sync
 */
export interface ServerDispatchOrder
  extends Omit<CreateDispatchOrderData, "DOGFechaCreado" | "dispatchOrderU"> {
  // Server-specific fields (not in form schema)
  DOGId: number;
  DOGOrganizacionId: string;
  DOGPurchaseOrderId: number | null;

  // Numeración
  DOGNro: number;
  DOGOrgSecuencia: number;

  // Información comercial (calculated by server)
  DOGValorTotalNeto: number;
  DOGValorTotalBruto: number;
  DOGTotalDescuento: number;
  DOGTotalIVA: number;
  DOGPesoTotalKg: number;

  // Estados y aprobaciones
  DOGEstado: "DRAFT" | "EMITTED" | "DISPATCHED" | "INVOICED" | "ANULATED";
  DOGModoSalida: "MANUAL" | "AUTOMATICO";
  DOGAprobado: string;
  DOGDespachado: string;
  /** True after a return on EMITTED until PDF is regenerated and warehouse emailed */
  DOGEmittedPdfNeedsWarehouseRefresh: boolean;

  // Fechas del ciclo de vida (server returns as strings)
  DOGFechaCreado: string;
  DOGFechaEmision: string | null;
  DOGFechaDespacho: string | null;
  DOGFechaFacturacion: string | null;
  DOGFechaVencimiento: string | null;

  // Auditoría
  creadoOModificado: string;
  usuario: string;

  // Relations
  ciudad: Ciudad;
  cltemae: Cliente;
  vendedor?: Vendedor;
  dispatchOrderU: ServerDispatchOrderItem[];
  dispatchOrderReturns?: ServerDispatchOrderItem[]; // Return items for informational display
  dispatchOrderDocuments?: Array<{
    DODId: number;
    DODOrganizacionId: string;
    DODDispatchOrderGId: number;
    DODFileName: string;
    DODFileKey: string;
    DODFileSize: number;
    DODMimeType: string;
    DODUploadedAt: string;
    DODUploadedBy: string;
  }>;
}

export type DispatchOrder = ServerDispatchOrder;

/**
 * Server response for list of dispatch orders
 */
export interface ServerDispatchOrdersResponse {
  data: ServerDispatchOrder[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

/**
 * Server response for next number
 */
export interface ServerNextNumberResponse {
  siguienteNumero: number;
}

/**
 * Server response for create dispatch order
 */
export interface ServerCreateDispatchOrderResponse {
  message: string;
  factura: ServerDispatchOrder;
  totals: {
    bruto: number;
    neto: number;
  };
}

/**
 * Server response for update dispatch order
 */
export interface ServerUpdateDispatchOrderResponse {
  message: string;
  factura: ServerDispatchOrder;
}

/**
 * Server response for emit dispatch order
 */
export interface ServerEmitDispatchOrderResponse {
  message: string;
  factura: ServerDispatchOrder;
}

/**
 * Exit movement (Movkar) for a dispatch order
 */
export interface MovkarSalida {
  MVId: number;
  MVInvcaruniId: number;
  MVLote: number;
  MVCantidad: number;
  MVCostoPrecio: number;
  MVCostoSalida?: number;
  invcaruni: {
    CKId: number;
    CKDescripcion: string;
  };
}

/**
 * Return item for the return dialog
 */
export interface ReturnItem {
  DOUId: number;
  productoId: number;
  productoNombre: string;
  lote: number;
  cantidadDespachada: number;
  cantidadYaDevuelta: number;
  cantidadADevolver: number; // editable
  costoSalida: number;
}

/**
 * Field warning from backend
 */
export interface FieldWarning {
  field: string;
  message: string;
  type: string;
}

/**
 * Response from update item endpoint
 */
export interface UpdateItemResponse {
  items: ServerDispatchOrderItem[];
  warnings?: FieldWarning[];
}
