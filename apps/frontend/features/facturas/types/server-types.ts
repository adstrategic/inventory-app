// Types for what the server actually returns (Prisma responses)

import type { Cliente } from "@/features/clients";
import type { Vendedor } from "@/features/vendedores";
import type { Ciudad } from "@/lib/api/geography";
import type { Producto } from "@/features/products";
import type { FacturaItem, CreateFacturaData } from "../schemas/factura-schema";
import type { TipoMovimiento } from "@/features/movement-types";
import { Bank } from "@/features/banks";

/**
 * Server response for a factura item
 * This matches what Prisma returns from facturau table
 * Extends FacturaItem from schema to keep types in sync
 */
export interface ServerFacturaItem extends FacturaItem {
  // Server-specific fields (not in form schema)
  FUId: number;
  FUOrganizacionId: string;
  FUFacturaId: number;
  FUMovCXCId: number;
  FUNro: number;
  FUCantidad: number; // Always 1 for manual invoices
  // Server returns calculated values instead of unit price
  FUVrNeto: number;
  FUVrBruto: number;
  FUDescuento: number;
  FUTieneImpuesto: boolean;
  FUDetalle: string;
  FULote: string;
  FULoteNroDocumento: string;
  creadoOModificado: string;
  usuario: string;
  FUDispatchAsInvcaruniId: number | null;
  // Relations
  invcaruni: Producto;
  /** Product whose description the client sees instead of `invcaruni`'s, when substituted. */
  dispatchAsInvcaruni?: Producto | null;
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
export interface ServerFactura extends Omit<
  CreateFacturaData,
  "FGFechaCreado" | "facturau" | "FGFechaVencimiento"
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
  FGTotalDescuento: number;
  FGTotalIVA: number;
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
  facturau: ServerFacturaItem[];
  movCXC?: ServerMovCXC[];
}

export type Factura = ServerFactura;

export type TipoPago =
  | "CONTADO"
  | "CANJE"
  | "CREDITO"
  | "WALLET"
  | "CREDIT_CARD"
  | "TRANSFER"
  | "CHECK";

/** What a mov_cxc row represents. Mirrors the backend MovCXCType enum. */
export enum MovCXCType {
  PAYMENT = "PAYMENT",
  DEBIT_NOTE = "DEBIT_NOTE",
  CREDIT_NOTE = "CREDIT_NOTE",
  CREDIT_NOTE_WITH_RETURN = "CREDIT_NOTE_WITH_RETURN",
}

export interface WalletPaymentDetails {
  WPId: number;
  WPNombreWallet: string;
  WPTelefonoOClave: string;
  bank: Bank;
}

export interface CreditCardPaymentDetails {
  CCPId: number;
  CCPMarca: "VISA" | "MASTERCARD" | "AMEX" | "DISCOVER" | "OTHER";
  CCPUltimos4Digitos: string;
  bank: Bank;
}

export interface TransferPaymentDetails {
  TPId: number;
  TPTipoCuenta: "CHECKING" | "SAVINGS" | "OTHER";
  TPNumeroCuenta: string;
  bank: Bank;
}

export interface CheckPaymentDetails {
  CHPId: number;
  CHPNumeroCheque: string;
  CHPFechaCheque: string;
  bank: Bank;
}

/**
 * Server response for a movCXC (payment or debit note)
 * This matches what Prisma returns from mov_cxc table
 */
export interface ServerMovCXC {
  MCId: number;
  MCOrganizacionId: string;
  MCFacturaId: number;
  MCMovementType: MovCXCType;
  MCNro: number;
  MCNroDocumento: string;
  MCDescripcion: string;
  MCValor: number;
  MCTipoPago: TipoPago;
  MCFecha: string;
  MCSecuencia: number;
  creadoOModificado: string;
  usuario: string;
  // Optional payment details
  walletPayment?: WalletPaymentDetails | null;
  creditCardPayment?: CreditCardPaymentDetails | null;
  transferPayment?: TransferPaymentDetails | null;
  checkPayment?: CheckPaymentDetails | null;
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
