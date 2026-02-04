// services/movement-types.services.ts
import { getSession } from "next-auth/react";
import handleApiResponse from "@/lib/api/handleApiResponse";
import {
  TipoMovimiento,
  CrearTipoMovimientoData,
  ActualizarTipoMovimientoData,
  TiposMovimientoResponse,
  TipoPropositoMovkar,
} from "../types/server-types";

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
export const movementTypesApi = {
  // Obtener todos los tipos de movimiento con paginación y búsqueda
  async obtenerTiposMovimiento(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<TiposMovimientoResponse> {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.search) searchParams.set("search", params.search);

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/tmovkar?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<TiposMovimientoResponse>(response);
  },

  // Obtener tipo de movimiento por secuencia
  async obtenerTipoMovimiento(orgSecuencia: number): Promise<TipoMovimiento> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/tmovkar/${orgSecuencia}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<TipoMovimiento>(response);
  },

  // Crear nuevo tipo de movimiento
  async crearTipoMovimiento(
    data: CrearTipoMovimientoData
  ): Promise<TipoMovimiento> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/tmovkar`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(data),
    });

    return handleApiResponse<TipoMovimiento>(response);
  },

  // Actualizar tipo de movimiento
  // Supports partial updates (PATCH) - only sends changed fields
  async actualizarTipoMovimiento(
    id: number,
    data: ActualizarTipoMovimientoData
  ): Promise<TipoMovimiento> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/tmovkar/${id}`,
      {
        method: "PATCH",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );

    return handleApiResponse<TipoMovimiento>(response);
  },

  // Eliminar tipo de movimiento
  async eliminarTipoMovimiento(id: number): Promise<{ message: string }> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/tmovkar/${id}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      }
    );

    // A successful DELETE returns 204 No Content, no body to parse.
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Error deleting movement type");
    }

    return { message: "Movement type deleted successfully" };
  },

  // Obtener propósitos disponibles (propósitos no asignados aún)
  async obtenerPropositosDisponibles(
    excludeTmovkarId?: number
  ): Promise<TipoPropositoMovkar[]> {
    const searchParams = new URLSearchParams();
    if (excludeTmovkarId) {
      searchParams.set("excludeTmovkarId", excludeTmovkarId.toString());
    }
    const url = `${API_BASE_URL}/api/inventario/tmovkar/available-purposes${
      searchParams.toString() ? `?${searchParams.toString()}` : ""
    }`;
    const response = await fetch(url, {
      method: "GET",
      headers: await getAuthHeaders(),
    });
    const result = await handleApiResponse<{ data: TipoPropositoMovkar[] }>(
      response
    );
    return result.data;
  },

  // Get next available class number for a movement type
  async obtenerSiguienteClaseDisponible(
    tipo: number
  ): Promise<{ nextClass: number }> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/tmovkar/next-available-class?tipo=${tipo}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<{ nextClass: number }>(response);
  },
};

// Hook personalizado para usar con React Query
export const useMovementTypesQueries = () => {
  return {
    // Claves para React Query
    keys: {
      all: ["movement-types"] as const,
      lists: () => [...useMovementTypesQueries().keys.all, "list"] as const,
      list: (params: { page?: number; limit?: number; search?: string }) =>
        [...useMovementTypesQueries().keys.lists(), params] as const,
      details: () => [...useMovementTypesQueries().keys.all, "detail"] as const,
      detail: (secuencia: number) =>
        [...useMovementTypesQueries().keys.details(), secuencia] as const,
      detailBySequence: (secuencia: number) =>
        [
          ...useMovementTypesQueries().keys.details(),
          "sequence",
          secuencia,
        ] as const,
      availablePurposes: (excludeTmovkarId?: number) =>
        [
          ...useMovementTypesQueries().keys.all,
          "available-purposes",
          excludeTmovkarId,
        ] as const,
      nextAvailableClass: (tipo: number) =>
        [
          ...useMovementTypesQueries().keys.all,
          "next-available-class",
          tipo,
        ] as const,
      /** Prefix to invalidate all next-available-class queries (e.g. from movements feature after creating a movement). */
      nextAvailableClassPrefix: () =>
        [
          ...useMovementTypesQueries().keys.all,
          "next-available-class",
        ] as const,
    },
  };
};

export default movementTypesApi;
