// lib/api/movimientos.ts
import { getSession } from "next-auth/react";
import handleApiResponse from "./handleApiResponse";
import { Ciudad } from "../types/ciudad";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Tipos base
export interface Movimiento {
  MVId: number;
  MVOrgSecuencia: number;
  MVTipoMovimientoId: number;
  MVLoteId: number;
  MVProveedorId?: number | null;
  MVClienteId?: number | null;
  MVFecha: string;
  MVPedido: number;
  MVNroDocumento: number;
  MVCantidad: number;
  MVCostoPrecio: number;
  MVDescuento: number;
  MVImpuesto: number;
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
  invcaruni: {
    CKId: number;
    CKDescripcion: string;
    CKReferencia: string;
    CKPrecioPublico: number;
  };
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

export interface CrearMovimientoData {
  movimiento: {
    MVTipoMovimientoId: number;
    MVLote: number;
    MVProveedorId?: number | null;
    MVClienteId?: number | null;
    MVFecha: string;
    MVPedido: number;
    MVNroDocumento: number;
    MVCantidad: number;
    MVCostoPrecio: number;
    MVDescuento?: number;
    MVImpuesto?: number;
    kardexLoteId: number;
    descripcionProducto?: string;
    referenciaProducto?: string;
    nombreProveedor?: string;
    nombreCliente?: string;
  };
  invcaruniId: number;
  almacenId: number;
  ciudadId: number;
  fechaKardex: string;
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
}

export interface Producto {
  CKId: number;
  CKDescripcion: string;
  CKReferencia: string;
  CKPrecioPublico: number;
}

export interface Almacen {
  ALId: number;
  ALNombre: string;
}

export interface Proveedor {
  MPId: number;
  MPDescripcion: string;
  MPNro: string;
}

export interface Cliente {
  CId: number;
  CNombreCliente: string;
  CNitCedula: bigint;
}

// Función helper para obtener headers con autenticación
async function getAuthHeaders(): Promise<HeadersInit> {
  const session = await getSession();

  if (!session?.accessToken) {
    throw new Error("No hay sesión activa");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.accessToken}`,
  };
}

// API Functions
export const movimientosApi = {
  // Obtener movimientos con filtros
  async obtenerMovimientos(
    params?: FiltrosMovimientos
  ): Promise<MovimientosResponse> {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.search) searchParams.set("search", params.search);
    if (params?.tipoMovimiento)
      searchParams.set("tipoMovimiento", params.tipoMovimiento.toString());
    if (params?.fechaInicio)
      searchParams.set("fechaInicio", params.fechaInicio);
    if (params?.fechaFin) searchParams.set("fechaFin", params.fechaFin);
    if (params?.kardexLoteId)
      searchParams.set("kardexLoteId", params.kardexLoteId.toString());
    if (params?.proveedorId)
      searchParams.set("proveedorId", params.proveedorId.toString());
    if (params?.clienteId)
      searchParams.set("clienteId", params.clienteId.toString());
    if (params?.nroDocumento)
      searchParams.set("nroDocumento", params.nroDocumento.toString());

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/movkar?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<MovimientosResponse>(response);
  },

  // Obtener movimiento por secuencial
  async obtenerMovimiento(secuencial: number): Promise<Movimiento> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/movkar/${secuencial}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<Movimiento>(response);
  },

  // Crear nuevo movimiento
  async crearMovimiento(
    data: CrearMovimientoData
  ): Promise<{ message: string; data: Movimiento }> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/movkar`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(data),
    });

    return handleApiResponse<{ message: string; data: Movimiento }>(response);
  },

  // Obtener tipos de movimiento
  async obtenerTiposMovimiento(): Promise<TipoMovimiento[]> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/tmovkar`, {
      method: "GET",
      headers: await getAuthHeaders(),
    });

    const result = await handleApiResponse<{ data: TipoMovimiento[] }>(
      response
    );
    return result.data;
  },

  // Obtener productos
  async obtenerProductos(search?: string): Promise<Producto[]> {
    const searchParams = new URLSearchParams();
    if (search) searchParams.set("search", search);

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/productos?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    const result = await handleApiResponse<{ data: Producto[] }>(response);
    return result.data;
  },

  // Obtener almacenes
  async obtenerAlmacenes(): Promise<Almacen[]> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/almacenes`, {
      method: "GET",
      headers: await getAuthHeaders(),
    });

    const result = await handleApiResponse<{ data: Almacen[] }>(response);
    return result.data;
  },

  // Obtener proveedores
  async obtenerProveedores(search?: string): Promise<Proveedor[]> {
    const searchParams = new URLSearchParams();
    if (search) searchParams.set("search", search);

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/proveedores?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    const result = await handleApiResponse<{ data: Proveedor[] }>(response);
    return result.data;
  },

  // Obtener clientes (cuando se implemente)
  async obtenerClientes(search?: string): Promise<Cliente[]> {
    const searchParams = new URLSearchParams();
    if (search) searchParams.set("search", search);

    // Por ahora retornamos array vacío hasta que se implemente el módulo de clientes
    return [];
  },

  // Buscar ciudades para autocompletado
  async buscarCiudades(query: string): Promise<Ciudad[]> {
    if (!query || query.length < 2) {
      return [];
    }

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/search/ciudades?q=${encodeURIComponent(
        query
      )}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<Ciudad[]>(response);
  },
};

// Hook personalizado para usar con React Query
export const useMovimientosQueries = () => {
  return {
    keys: {
      all: ["movimientos"] as const,
      lists: () => [...useMovimientosQueries().keys.all, "list"] as const,
      list: (params: FiltrosMovimientos) =>
        [...useMovimientosQueries().keys.lists(), params] as const,
      detailsBySequence: () =>
        [...useMovimientosQueries().keys.all, "detail"] as const,
      detailBySequence: (secuencial: number) =>
        [
          ...useMovimientosQueries().keys.detailsBySequence(),
          secuencial,
        ] as const,
      tiposMovimiento: () => ["tipos-movimiento"] as const,
      productos: (search?: string) => ["productos", search] as const,
      almacenes: () => ["almacenes"] as const,
      proveedores: (search?: string) => ["proveedores", search] as const,
      clientes: (search?: string) => ["clientes", search] as const,
      ciudades: (query: string) => ["ciudades", query] as const,
    },
  };
};

// Funciones utilitarias
export const movimientosUtils = {
  // Formatear fecha para mostrar
  formatearFecha: (fecha: string): string => {
    return new Date(fecha).toLocaleDateString("es-CO", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  },

  // Formatear moneda
  formatearMoneda: (valor: number): string => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 2,
    }).format(valor);
  },

  // Obtener color del tipo de movimiento
  obtenerColorTipo: (tipo: number): string => {
    switch (tipo) {
      case 1:
        return "text-green-600 bg-green-50"; // Entrada
      case 2:
        return "text-red-600 bg-red-50"; // Salida
      default:
        return "text-gray-600 bg-gray-50";
    }
  },

  // Obtener icono del tipo de movimiento
  obtenerIconoTipo: (tipo: number): string => {
    switch (tipo) {
      case 1:
        return "↗️"; // Entrada
      case 2:
        return "↙️"; // Salida
      default:
        return "↔️";
    }
  },

  // Formatear cantidad
  formatearCantidad: (cantidad: number): string => {
    return new Intl.NumberFormat("es-CO", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(cantidad);
  },
};

export default movimientosApi;
