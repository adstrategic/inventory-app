import { getSession } from "next-auth/react";
import handleApiResponse from "./handleApiResponse";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// --- Tipos para Unidades ---

export interface Unidad {
  id: number;
  nombre: string;
  descripcion: string;
  organizacionId: string;
  // createdAt: string;
  // updatedAt: string;
}

export interface CrearUnidadData {
  nombre: string;
  descripcion: string;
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

export const unidadesApi = {
  // Obtener lista de unidades con paginación y filtros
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

  // Obtener una unidad por su ID
  async obtenerUnidad(id: number): Promise<Unidad> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/unidades/${id}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );
    return handleApiResponse<Unidad>(response);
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
  async eliminarUnidad(id: number): Promise<{ message: string }> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/unidades/${id}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      }
    );
    // DELETE exitoso no devuelve cuerpo, handleApiResponse podría fallar.
    // Asumimos que un 204 (No Content) es éxito.
    if (response.status === 204) return { message: "Unidad eliminada" };
    return handleApiResponse<{ message: string }>(response);
  },
};

// --- React Query Keys ---

export const useUnidadesQueries = () => {
  return {
    keys: {
      all: ["unidades"] as const,
      lists: () => [...useUnidadesQueries().keys.all, "list"] as const,
      list: (params: any) =>
        [...useUnidadesQueries().keys.lists(), params] as const,
      details: () => [...useUnidadesQueries().keys.all, "detail"] as const,
      detail: (id: number) =>
        [...useUnidadesQueries().keys.details(), id] as const,
    },
  };
};

// --- Funciones Utilitarias ---
export const unidadesUtils = {
  // Formatear el nombre de la unidad para mostrar
  formatNombre: (nombre: string): string => {
    return nombre.charAt(0).toUpperCase() + nombre.slice(1).toLowerCase();
  },

  // Validar si el nombre de la unidad es válido
  validarNombre: (nombre: string): boolean => {
    return nombre.trim().length >= 2 && nombre.trim().length <= 50;
  },

  // Validar si la descripción de la unidad es válida
  validarDescripcion: (descripcion: string): boolean => {
    return descripcion.trim().length <= 200;
  },
};
