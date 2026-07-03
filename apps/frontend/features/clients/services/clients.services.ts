import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
// lib/api/clientes.ts
import handleApiResponse from "@/lib/api/handleApiResponse";
import { ClientFormData } from "../schemas/client-form-schema";
import { ActualizarClienteData } from "@/features/clients/schemas/client-form-schema";
import { Cliente, ClientesResponse } from "../types/server-types";


// Función helper para obtener headers con autenticación

// API Functions
export const clientesApi = {
  // Obtener todos los clientes con paginación y búsqueda
  async obtenerClientes(params?: {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?:
      | "CFechaIngreso"
      | "CRazonSocial"
      | "CNombreCliente"
      | "CNitCedula"
      | "city"
      | "CTelefono1"
      | "CCorreo1";
    sortOrder?: "asc" | "desc";
  }): Promise<ClientesResponse> {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.search) searchParams.set("search", params.search);
    if (params?.sortBy) searchParams.set("sortBy", params.sortBy);
    if (params?.sortOrder) searchParams.set("sortOrder", params.sortOrder);

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/clientes?${searchParams}`,
      {
        method: "GET",
      }
    );

    return handleApiResponse<ClientesResponse>(response);
  },

  // Obtener cliente por secuencia
  async obtenerCliente(secuencia: number): Promise<Cliente> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/clientes/${secuencia}`,
      {
        method: "GET",
      }
    );

    return handleApiResponse<Cliente>(response);
  },

  // Crear nuevo cliente
  async crearCliente(data: ClientFormData): Promise<Cliente> {
    const response = await apiFetch(`${API_BASE_URL}/api/inventario/clientes`, {
      method: "POST",
      body: JSON.stringify(data),
    });

    return handleApiResponse<Cliente>(response);
  },

  // Actualizar cliente
  // Supports partial updates (PATCH) - only sends changed fields
  async actualizarCliente(
    id: number,
    data: ActualizarClienteData
  ): Promise<Cliente> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/clientes/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    );

    return handleApiResponse<Cliente>(response);
  },

  // Eliminar cliente
  async eliminarCliente(id: number): Promise<{ message: string }> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/clientes/${id}`,
      {
        method: "DELETE",
      }
    );

    return handleApiResponse<{ message: string }>(response);
  },
};

// Hook personalizado para usar con React Query/SWR
export const useClientesQueries = () => {
  return {
    // Claves para React Query
    keys: {
      all: ["clientes"] as const,
      lists: () => [...useClientesQueries().keys.all, "list"] as const,
      list: (params: {
        page?: number;
        limit?: number;
        search?: string;
        sortBy?: string;
        sortOrder?: "asc" | "desc";
      }) => [...useClientesQueries().keys.lists(), params] as const,
      details: () => [...useClientesQueries().keys.all, "detail"] as const,
      detail: (secuencia: number) =>
        [...useClientesQueries().keys.details(), secuencia] as const,
      detailBySequence: (secuencia: number) =>
        [
          ...useClientesQueries().keys.details(),
          "sequence",
          secuencia,
        ] as const,
      ciudades: (query: string) => ["ciudades", query] as const,
      vendedores: (query?: string) => ["vendedores", query || "all"] as const,
    },
  };
};

export default clientesApi;
