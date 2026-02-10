import { getSession } from "next-auth/react";
import handleApiResponse from "@/lib/api/handleApiResponse";
import { Ciudad } from "@/lib/api/geography";
import { Producto } from "@/features/products";
import type {
  Movimiento,
  MovimientosResponse,
  FiltrosMovimientos,
  Almacen,
  LoteDisponible,
} from "../types/server-types";
import type {
  MovementFormData,
  MovementFormDataSingle,
} from "../schemas/movement-form-schema";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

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
export const movementsApi = {
  // Obtener movimientos con filtros
  async obtenerMovimientos(
    params?: FiltrosMovimientos,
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
      },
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
      },
    );

    return handleApiResponse<Movimiento>(response);
  },

  // Crear nuevo movimiento
  async crearMovimiento(
    data: MovementFormData,
  ): Promise<{ message: string; data: Movimiento }> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/movkar`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(data),
    });

    return handleApiResponse<{ message: string; data: Movimiento }>(response);
  },

  // Crear múltiples movimientos en una sola petición (una transacción en backend)
  async crearMovimientosBulk(payload: {
    lineas: MovementFormDataSingle[];
  }): Promise<{ message: string; data: Movimiento[]; count: number }> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/movkar/bulk`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    return handleApiResponse<{
      message: string;
      data: Movimiento[];
      count: number;
    }>(response);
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
      },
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

  // Buscar ciudades para autocompletado
  async buscarCiudades(query: string): Promise<Ciudad[]> {
    if (!query || query.length < 2) {
      return [];
    }

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/search/ciudades?q=${encodeURIComponent(
        query,
      )}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      },
    );

    return handleApiResponse<Ciudad[]>(response);
  },

  // Obtener lotes disponibles por producto y almacén
  async obtenerLotesDisponibles(
    productoId: number,
    almacenId: number,
    ciudadId?: number,
  ): Promise<LoteDisponible[]> {
    const searchParams = new URLSearchParams();
    searchParams.set("productoId", productoId.toString());
    searchParams.set("almacenId", almacenId.toString());
    if (ciudadId) searchParams.set("ciudadId", ciudadId.toString());

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/kardex/lotes-disponibles?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      },
    );

    const result = await handleApiResponse<{ data: LoteDisponible[] }>(
      response,
    );
    return result.data;
  },

  // Obtener costo promedio de un producto en un almacén
  async obtenerCostoPromedio(
    productoId: number,
    almacenId: number,
  ): Promise<number> {
    const searchParams = new URLSearchParams();
    searchParams.set("invcaruniId", productoId.toString());
    searchParams.set("almacenId", almacenId.toString());

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/movkar/costo-promedio?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      },
    );

    const result = await handleApiResponse<{ costoPromedio: number }>(response);
    return result.costoPromedio;
  },

  // Obtener último lote disponible
  async obtenerUltimoLote(params: {
    invcaruniId: number;
    almacenId: number;
    nroDocumento?: string;
  }): Promise<{ ultimoLote: number }> {
    const searchParams = new URLSearchParams({
      invcaruniId: params.invcaruniId.toString(),
      almacenId: params.almacenId.toString(),
    });

    if (params.nroDocumento) {
      searchParams.set("nroDocumento", params.nroDocumento);
    }

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/movkar/ultimo-lote?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      },
    );

    return handleApiResponse<{ ultimoLote: number }>(response);
  },

  // Actualizar costo de entrada temporal cero
  async actualizarCostoCero(
    movimientoId: number,
    nuevoCosto: number,
  ): Promise<{
    message: string;
    data: {
      movimientoActualizado: number;
      nuevoCosto: number;
      nuevoCostoPromedioPonderado: number;
      salidasActualizadas: number;
    };
  }> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/movkar/${movimientoId}`,
      {
        method: "PATCH",
        headers: await getAuthHeaders(),
        body: JSON.stringify({ nuevoCosto }),
      },
    );

    return handleApiResponse<{
      message: string;
      data: {
        movimientoActualizado: number;
        nuevoCosto: number;
        nuevoCostoPromedioPonderado: number;
        salidasActualizadas: number;
      };
    }>(response);
  },
};

// Hook personalizado para usar con React Query
export const useMovementsQueries = () => {
  return {
    keys: {
      all: ["movements"] as const,
      lists: () => [...useMovementsQueries().keys.all, "list"] as const,
      list: (params: FiltrosMovimientos) =>
        [...useMovementsQueries().keys.lists(), params] as const,
      detailsBySequence: () =>
        [...useMovementsQueries().keys.all, "detail"] as const,
      detailBySequence: (secuencial: number) =>
        [
          ...useMovementsQueries().keys.detailsBySequence(),
          secuencial,
        ] as const,
      productos: (search?: string) => ["productos", search] as const,
      almacenes: () => ["almacenes"] as const,
      ciudades: (query: string) => ["ciudades", query] as const,
      lotesDisponibles: (productoId?: number, almacenId?: number) =>
        ["lotes-disponibles", productoId, almacenId] as const,
      costoPromedio: (productoId?: number, almacenId?: number) =>
        ["costo-promedio", productoId, almacenId] as const,
    },
  };
};

// Funciones utilitarias
export const movementsUtils = {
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

export default movementsApi;
