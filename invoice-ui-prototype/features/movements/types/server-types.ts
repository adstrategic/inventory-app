import { Producto } from "@/lib/api/productos";

// Tipos base
export interface Movimiento {
  MVId: number;
  MVOrgSecuencia: number;
  MVTipoMovimientoId: number;
  MVLote: number;
  MVProveedorId?: number | null;
  MVClienteId?: number | null;
  MVFecha: string;
  MVPedido: number;
  MVNroDocumento: number;
  MVCantidad: number;
  MVCostoPrecio: number;
  MVCostoSalida: number;
  MVDescuento: number;
  MVImpuesto: number;
  MVEsCostoTemporalCero: boolean;
  creadoOModificado: string;
  usuario: string;

  // Relaciones
  tmovkar: {
    TId: number;
    TDescripcion: string;
    TTipo: number;
    TAfecta: boolean;
    TProv: boolean;
    TPedido: string;
    TFactura: string;
  };

  invcaruni: Producto;
  almacen: {
    ALId: number;
    ALNombre: string;
    ALTelefono: string;
  };
  organizacion: {
    id: string;
    nombre: string;
  };
  mproved?: {
    MPId: number;
    MPDescripcion: string;
    MPNro: string;
  } | null;
  cltemae?: {
    CId: number;
    CNombreCliente: string;
    CNitCedula: bigint;
  } | null;
  kardexDet: {
    KDId: number;
    KDFecha: string;
    KDExistenciaFin: number;
  };
}

export interface MovimientosResponse {
  data: Movimiento[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface FiltrosMovimientos {
  page?: number;
  limit?: number;
  search?: string;
  tipoMovimiento?: number;
  fechaInicio?: string;
  fechaFin?: string;
  kardexLoteId?: number;
  proveedorId?: number;
  clienteId?: number;
  nroDocumento?: number;
}

// Tipos para selectores
export interface TipoMovimiento {
  TId: number;
  TDescripcion: string;
  TTipo: number;
  TAfecta: boolean;
  TProv: boolean;
  TRequiere: boolean;
  TAbreviatura: string;
}

export interface Almacen {
  ALId: number;
  ALNombre: string;
}

// Nuevo tipo para lotes disponibles
export interface LoteDisponible {
  KLId: number;
  KLLote: number;
  KLNroDocumento: string; // Document number to differentiate lots
  KLExistenciaFin: number;
  KLCostoPromedio: number;
  KLFechaUltimaEntrada: string;
  ciudad: {
    id: number;
    nombre: string;
  };
}
