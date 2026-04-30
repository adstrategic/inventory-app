import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "./handleApiResponse";
import { ProductosResponse } from "./productos";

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

const jsonHeaders: HeadersInit = { "Content-Type": "application/json" };

export const unidadesApi = {
  // Obtener la lista de unidades (con búsqueda opcional)
  async obtenerUnidades(params?: {
    page?: number;
    search?: string;
  }): Promise<UnidadesResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.search) searchParams.set("search", params.search);

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/unidades?${searchParams}`,
      {
        method: "GET",
        headers: jsonHeaders,
        credentials: "include",
      }
    );
    return handleApiResponse<UnidadesResponse>(response);
  },

  async obtenerUnidad(sequence: number): Promise<Unidad> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/unidades/${sequence}`,
      {
        method: "GET",
        headers: jsonHeaders,
        credentials: "include",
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

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/unidades/${unidadId}/productos?${searchParams}`,
      {
        method: "GET",
        headers: jsonHeaders,
        credentials: "include",
      }
    );
    return handleApiResponse<ProductosResponse>(response);
  },

  // Crear una nueva unidad
  async crearUnidad(data: CrearUnidadData): Promise<Unidad> {
    const response = await apiFetch(`${API_BASE_URL}/api/inventario/unidades`, {
      method: "POST",
      headers: jsonHeaders,
      credentials: "include",
      body: JSON.stringify(data),
    });
    return handleApiResponse<Unidad>(response);
  },

  // Actualizar una unidad
  async actualizarUnidad(
    id: number,
    data: ActualizarUnidadData
  ): Promise<Unidad> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/unidades/${id}`,
      {
        method: "PUT",
        headers: jsonHeaders,
        credentials: "include",
        body: JSON.stringify(data),
      }
    );
    return handleApiResponse<Unidad>(response);
  },

  // Eliminar una unidad
  async eliminarUnidad(id: number): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/unidades/${id}`,
      {
        method: "DELETE",
        headers: jsonHeaders,
        credentials: "include",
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
