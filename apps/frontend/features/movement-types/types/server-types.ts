// Types for Movement Types Module

/**
 * Well-known slots in the movement type catalog. Every purpose here writes
 * inventory movements; the receivable/payable ledgers use MovCXCType and
 * MovCXPType instead.
 */
export enum TipoPropositoMovkar {
  DISPATCH_ORDER = "DISPATCH_ORDER",
  DISPATCH_ORDER_DEVOLUCION = "DISPATCH_ORDER_DEVOLUCION",
  DISPATCH_ORDER_ANULACION = "DISPATCH_ORDER_ANULACION",
  FACTURA_DEVOLUCION = "FACTURA_DEVOLUCION",
  PURCHASE_ORDER = "PURCHASE_ORDER",
  PERDIDA_CALIDAD = "PERDIDA_CALIDAD",
}

export interface TipoMovimiento {
  TId: number;
  TTipo: number;
  TClase: number;
  TOrgSecuencia: number;
  TDescripcion: string;
  TAbreviatura: string;
  TAfecta: boolean;
  TPedido: boolean;
  TFactura: boolean;
  TProv: boolean;
  TCliente: boolean;
  TRequiere: boolean;
  TRecalcular: boolean;
  TAjusteInventario: boolean;
  TProposito?: TipoPropositoMovkar | null;
}

export interface CrearTipoMovimientoData {
  TTipo: number;
  TClase: number;
  TDescripcion: string;
  TAbreviatura: string;
  TAfecta: boolean;
  TPedido: boolean;
  TFactura: boolean;
  TProv: boolean;
  TCliente: boolean;
  TRequiere: boolean;
  TRecalcular: boolean;
  TAjusteInventario: boolean;
  TProposito?: TipoPropositoMovkar | null;
}

export interface ActualizarTipoMovimientoData extends Partial<CrearTipoMovimientoData> {}

export interface TiposMovimientoResponse {
  data: TipoMovimiento[];
  pagination: {
    page: number;
    totalItems: number;
    totalPages: number;
  };
}
