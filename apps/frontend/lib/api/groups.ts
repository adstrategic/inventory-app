import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "./handleApiResponse";
import { ProductosResponse } from "./productos";

// --- Tipos para Grupos ---

export interface Grupo {
  GId: number;
  GOrganizacionId: string;
  GNro: number;
  GDescripcion: string;
  GOrgSecuencia: number;
}

export interface CrearGrupoData {
  GNro: number;
  GDescripcion: string;
}

export interface ActualizarGrupoData extends Partial<CrearGrupoData> {}

export interface GruposResponse {
  data: Grupo[]; // El backend devuelve los datos en una propiedad 'data'
  pagination: {
    page: number;
    totalItems: number;
    totalPages: number;
  };
}

const jsonHeaders: HeadersInit = { "Content-Type": "application/json" };

export const gruposApi = {
  // Obtener la lista de grupos (con búsqueda opcional)
  async obtenerGrupos(params?: {
    page?: number;
    search?: string;
  }): Promise<GruposResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.search) searchParams.set("search", params.search);

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/grupos?${searchParams}`,
      {
        method: "GET",
        headers: jsonHeaders,
        credentials: "include",
      }
    );
    return handleApiResponse<GruposResponse>(response);
  },

  // Obtener el siguiente número de grupo disponible
  async obtenerSiguienteNumero(): Promise<{ siguienteNumero: number }> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/grupos/siguiente-numero`,
      {
        method: "GET",
        headers: jsonHeaders,
        credentials: "include",
      }
    );
    return handleApiResponse<{ siguienteNumero: number }>(response);
  },

  async obtenerGrupo(orgSecuencia: number): Promise<Grupo> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/grupos/${orgSecuencia}`,
      {
        method: "GET",
        headers: jsonHeaders,
        credentials: "include",
      }
    );
    return handleApiResponse<Grupo>(response);
  },

  // Obtener productos por grupo
  async obtenerProductosPorGrupo(
    grupoId: number,
    params?: {
      page?: number;
      search?: string;
    }
  ): Promise<ProductosResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.search) searchParams.set("search", params.search);

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/grupos/${grupoId}/productos?${searchParams}`,
      {
        method: "GET",
        headers: jsonHeaders,
        credentials: "include",
      }
    );
    return handleApiResponse<ProductosResponse>(response);
  },

  // Crear un nuevo grupo
  async crearGrupo(data: CrearGrupoData): Promise<Grupo> {
    const response = await apiFetch(`${API_BASE_URL}/api/inventario/grupos`, {
      method: "POST",
      headers: jsonHeaders,
      credentials: "include",
      body: JSON.stringify(data),
    });
    return handleApiResponse<Grupo>(response);
  },

  // Actualizar un grupo
  async actualizarGrupo(
    sequence: number,
    data: ActualizarGrupoData
  ): Promise<Grupo> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/grupos/${sequence}`,
      {
        method: "PUT",
        headers: jsonHeaders,
        credentials: "include",
        body: JSON.stringify(data),
      }
    );
    return handleApiResponse<Grupo>(response);
  },

  // Eliminar un grupo
  async eliminarGrupo(id: number): Promise<void> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/grupos/${id}`,
      {
        method: "DELETE",
        headers: jsonHeaders,
        credentials: "include",
      }
    );
    // Un DELETE exitoso devuelve 204 No Content, no hay cuerpo que parsear.
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Error al eliminar el grupo");
    }
  },
};

// --- React Query Keys ---

export const useGruposQueries = () => {
  return {
    keys: {
      all: ["grupos"] as const,
      lists: () => [...useGruposQueries().keys.all, "list"] as const,
      list: (params: { search?: string }) =>
        [...useGruposQueries().keys.lists(), params] as const,
      detailsBySequence: () =>
        [...useGruposQueries().keys.all, "detail"] as const,
      detailBySequence: (sequence: number) =>
        [...useGruposQueries().keys.detailsBySequence(), sequence] as const,
      products: () => [...useGruposQueries().keys.all, "products"] as const,
      productsByGroup: (
        groupId: number,
        params?: { page?: number; search?: string }
      ) => [...useGruposQueries().keys.products(), groupId, params] as const,
      nextNumber: () => [...useGruposQueries().keys.all, "nextNumber"] as const,
    },
  };
};
