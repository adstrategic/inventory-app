import { getSession } from "next-auth/react";
import handleApiResponse from "./handleApiResponse";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// --- Tipos para Grupos ---

export interface Grupo {
  id: number;
  nro: number;
  descripcion: string;
}

export interface CrearGrupoData {
  nro: number;
  descripcion: string;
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

// --- API Client ---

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

export const gruposApi = {
  // Obtener la lista de grupos (con búsqueda opcional)
  async obtenerGrupos(params?: {
    page?: number;
    search?: string;
  }): Promise<GruposResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.search) searchParams.set("search", params.search);

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/grupos?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );
    return handleApiResponse<GruposResponse>(response);
  },

  async obtenerGrupo(id: number): Promise<Grupo> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/grupos/${id}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );
    return handleApiResponse<Grupo>(response);
  },

  // Crear un nuevo grupo
  async crearGrupo(data: CrearGrupoData): Promise<Grupo> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/grupos`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleApiResponse<Grupo>(response);
  },

  // Actualizar un grupo
  async actualizarGrupo(id: number, data: ActualizarGrupoData): Promise<Grupo> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/grupos/${id}`,
      {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );
    return handleApiResponse<Grupo>(response);
  },

  // Eliminar un grupo
  async eliminarGrupo(id: number): Promise<void> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/grupos/${id}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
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
      details: () => [...useGruposQueries().keys.all, "detail"] as const,
      detail: (id: number) =>
        [...useGruposQueries().keys.details(), id] as const,
    },
  };
};
