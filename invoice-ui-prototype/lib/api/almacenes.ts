import { getSession } from "next-auth/react";
import handleApiResponse from "./handleApiResponse";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// --- Tipos para Almacenes ---

export interface Almacen {
  ALId: number;
  ALOrgSecuencia: number;
  ALOrganizacionId: string;
  ALCiudadId: number;
  ALNombre: string;
  ALResponsable: string;
  ALDireccion: string;
  ALTelefono: string;
  // ALCuentaContable: string;
  creadoOModificado: string;
  usuario: string;
  ciudad: {
    id: number;
    estadoId: number;
    nombre: string;
    estado: {
      id: number;
      paisId: number;
      nombre: string;
      pais: { id: number; nombre: string; codigo: string };
    };
  };
}

export interface CrearAlmacenData {
  ALCiudadId: number;
  ALNombre: string;
  ALResponsable: string;
  ALDireccion: string;
  ALTelefono: string;
  // ALCuentaContable: string;
}

export interface ActualizarAlmacenData extends Partial<CrearAlmacenData> {}

export interface AlmacenesResponse {
  data: Almacen[];
  pagination: {
    page: number;
    limit: number;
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

export const almacenesApi = {
  // Obtener la lista de almacenes (con búsqueda opcional)
  async obtenerAlmacenes(params?: {
    page?: number;
    search?: string;
  }): Promise<AlmacenesResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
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

  // Crear un nuevo almacén
  async crearAlmacen(data: CrearAlmacenData): Promise<Almacen> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/almacenes`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleApiResponse<Almacen>(response);
  },

  // Actualizar un almacén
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

  // Eliminar un almacén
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

// --- React Query Keys ---

export const useAlmacenesQueries = () => {
  return {
    keys: {
      all: ["almacenes"] as const,
      lists: () => [...useAlmacenesQueries().keys.all, "list"] as const,
      list: (params: { search?: string }) =>
        [...useAlmacenesQueries().keys.lists(), params] as const,
      detailsBySequence: () =>
        [...useAlmacenesQueries().keys.all, "detail"] as const,
      detailBySequence: (sequence: number) =>
        [...useAlmacenesQueries().keys.detailsBySequence(), sequence] as const,
    },
  };
};
