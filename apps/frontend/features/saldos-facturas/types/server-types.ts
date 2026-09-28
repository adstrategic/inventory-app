// Types for what the server actually returns (Prisma responses)

import type { Cliente } from "@/features/clients";
import type { Vendedor } from "@/features/vendedores";
import type { Ciudad } from "@/lib/api/geography";
import type { Producto } from "@/features/products";
import type {
  SaldosFacturaItem,
  CreateSaldosFacturaHeaderData,
} from "../schemas/saldos-factura-schema";

/**
 * Server response for a factura item
 * This matches what Prisma returns from facturau table
 * Extends FacturaItem from schema to keep types in sync
 */
export interface ServerSaldosFacturaItem extends SaldosFacturaItem {
  // Server-specific fields (not in form schema)
  FUId: number;
  FUOrganizacionId: string;
  FUFacturaId: number;
  FUNro: number;
  FUCantidad: number; // Always 1 for manual invoices
  // Server returns calculated values instead of unit price
  FUVrNeto: number;
  FUVrBruto: number;
  FUDescuento: number;
  FUTieneImpuesto: boolean;
  FUDetalle: string;
  FULote: number;
  creadoOModificado: string;
  usuario: string;
  // Relations
  invcaruni: Producto;
}

export enum EstadoFactura {
  ACTIVE = "ACTIVE",
  PAID = "PAID",
  OVERDUE = "OVERDUE",
  VOIDED = "VOIDED",
}

/**
 * Server response for a factura
 * This matches what Prisma returns from facturag table
 * Extends CreateFacturaData from schema to keep types in sync
 */
export interface ServerFactura
  extends Omit<
    CreateSaldosFacturaHeaderData,
    "FGFechaCreado" | "FGFechaVencimiento" | "FGValorTotal"
  > {
  // Server-specific fields (not in form schema)
  FGId: number;
  FGOrganizacionId: string;
  FGPurchaseOrderId: number | null;
  FGDispatchOrderGId: number | null;

  // Numeración
  FGNro: number;
  FGOrgSecuencia: number;

  // Información comercial (calculated by server)
  FGValorTotalNeto: number;
  /** FGValorTotalNeto - credit notes + debit notes. */
  FGValorTotalAjustado: number;
  FGValorTotalBruto: number;
  FGSaldo: number;

  // Estados y aprobaciones
  FGEstado: EstadoFactura;
  FGFacturaDeSaldo: boolean;

  // Fechas del ciclo de vida (server returns as strings)
  FGFechaCreado: string;
  FGFechaVencimiento: string;
  FGFechaPago: string | null;

  // Auditoría
  creadoOModificado: string;
  usuario: string;

  // Relations
  ciudad: Ciudad;
  cltemae: Cliente;
  vendedor: Vendedor;
  facturau: ServerSaldosFacturaItem[];
  movCXC: ServerMovCXC[];
}

export type Factura = ServerFactura;

export interface ServerMovCXC {
  MCId: number;
  MCOrganizacionId: string;
  MCFacturaId: number;
  MCNro: number;
  MCNroDocumento: number;
  MCDescripcion: string;
  MCValor: number;
}

/**
 * Server response for list of facturas
 */
export interface ServerFacturasResponse {
  data: ServerFactura[];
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
 * Server response for create factura
 */
export interface ServerCreateFacturaResponse {
  message: string;
  factura: ServerFactura;
  totals: {
    bruto: number;
    neto: number;
  };
}

/**
 * Server response for update factura
 */
export interface ServerUpdateFacturaResponse {
  message: string;
  factura: ServerFactura;
}

/**
 * Server response for emit factura
 */
export interface ServerEmitFacturaResponse {
  message: string;
  factura: ServerFactura;
}
