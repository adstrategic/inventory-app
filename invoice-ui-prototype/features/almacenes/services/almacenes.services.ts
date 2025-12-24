// services/almacenes.services.ts
import { getSession } from "next-auth/react";
import handleApiResponse from "@/lib/api/handleApiResponse";
import { AlmacenFormData } from "../schemas/almacen-form-schema";
import { ActualizarAlmacenData } from "../schemas/almacen-form-schema";
import { Almacen, AlmacenesResponse } from "../types/server-types";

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
export const almacenesApi = {
  // Obtener todos los almacenes con paginación y búsqueda
  async obtenerAlmacenes(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<AlmacenesResponse> {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.search) searchParams.set("search", params.search);

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/almacenes?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<AlmacenesResponse>(response);
  },

  // Obtener almacén por secuencia
  async obtenerAlmacen(orgSecuencia: number): Promise<Almacen> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/almacenes/${orgSecuencia}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<Almacen>(response);
  },

  // Crear nuevo almacén
  async crearAlmacen(data: AlmacenFormData): Promise<Almacen> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/almacenes`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(data),
    });

    return handleApiResponse<Almacen>(response);
  },

  // Actualizar almacén
  // Supports partial updates (PATCH) - only sends changed fields
  async actualizarAlmacen(
    id: number,
    data: ActualizarAlmacenData
  ): Promise<Almacen> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/almacenes/${id}`,
      {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );

    return handleApiResponse<Almacen>(response);
  },

  // Eliminar almacén
  async eliminarAlmacen(id: number): Promise<void> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/almacenes/${id}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      }
    );
    // Un DELETE exitoso devuelve 204 No Content, no hay cuerpo que parsear.
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Error al eliminar el almacén");
    }
  },
};

// Hook personalizado para usar con React Query/SWR
export const useAlmacenesQueries = () => {
  return {
    // Claves para React Query
    keys: {
      all: ["almacenes"] as const,
      lists: () => [...useAlmacenesQueries().keys.all, "list"] as const,
      list: (params: { page?: number; limit?: number; search?: string }) =>
        [...useAlmacenesQueries().keys.lists(), params] as const,
      details: () => [...useAlmacenesQueries().keys.all, "detail"] as const,
      detail: (secuencia: number) =>
        [...useAlmacenesQueries().keys.details(), secuencia] as const,
      detailBySequence: (secuencia: number) =>
        [
          ...useAlmacenesQueries().keys.details(),
          "sequence",
          secuencia,
        ] as const,
    },
  };
};

export default almacenesApi;

