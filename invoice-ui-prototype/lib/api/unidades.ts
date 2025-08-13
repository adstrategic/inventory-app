import { getSession } from "next-auth/react";
import handleApiResponse from "./handleApiResponse";
import { ProductosResponse } from "./productos";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// --- Tipos para Unidades ---

export interface Unidad {
  UMId: number;
  UMOrgSecuencia: number;
  UMNombre: string;
  UMDescripcion: string;
  UMOrganizacionId: string;
}

export interface CrearUnidadData {
  UMNombre: string;
  UMDescripcion: string;
}

export interface ActualizarUnidadData extends Partial<CrearUnidadData> {}

export interface UnidadesResponse {
  data: Unidad[];
  pagination: {
    page: number;
    totalItems: number;
    totalPages: number;
  };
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

export const unidadesApi = {
  // Obtener la lista de unidades (con búsqueda opcional)
  async obtenerUnidades(params?: {
    page?: number;
    search?: string;
  }): Promise<UnidadesResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.search) searchParams.set("search", params.search);

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/unidades?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );
    return handleApiResponse<UnidadesResponse>(response);
  },

  async obtenerUnidad(sequence: number): Promise<Unidad> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/unidades/${sequence}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );
    return handleApiResponse<Unidad>(response);
  },

  // Obtener productos por unidad
  async obtenerProductosPorUnidad(
    unidadId: number,
    params?: {
      page?: number;
      search?: string;
    }
  ): Promise<ProductosResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.search) searchParams.set("search", params.search);

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/unidades/${unidadId}/productos?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );
    return handleApiResponse<ProductosResponse>(response);
  },

  // Crear una nueva unidad
  async crearUnidad(data: CrearUnidadData): Promise<Unidad> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/unidades`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleApiResponse<Unidad>(response);
  },

  // Actualizar una unidad
  async actualizarUnidad(
    id: number,
    data: ActualizarUnidadData
  ): Promise<Unidad> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/unidades/${id}`,
      {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );
    return handleApiResponse<Unidad>(response);
  },

  // Eliminar una unidad
  async eliminarUnidad(id: number): Promise<void> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/unidades/${id}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      }
    );
    // Un DELETE exitoso devuelve 204 No Content, no hay cuerpo que parsear.
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Error al eliminar la unidad");
    }
  },
};

// --- React Query Keys ---

export const useUnidadesQueries = () => {
  return {
    keys: {
      all: ["unidades"] as const,
      lists: () => [...useUnidadesQueries().keys.all, "list"] as const,
      list: (params: { search?: string }) =>
        [...useUnidadesQueries().keys.lists(), params] as const,
      detailsBySequence: () =>
        [...useUnidadesQueries().keys.all, "detail"] as const,
      detailBySequence: (sequence: number) =>
        [...useUnidadesQueries().keys.detailsBySequence(), sequence] as const,
      products: () => [...useUnidadesQueries().keys.all, "products"] as const,
      productsByUnit: (
        unitId: number,
        params?: { page?: number; search?: string }
      ) => [...useUnidadesQueries().keys.products(), unitId, params] as const,
    },
  };
};
