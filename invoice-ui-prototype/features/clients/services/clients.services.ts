// lib/api/clientes.ts
import { getSession } from "next-auth/react";
import handleApiResponse from "@/lib/api/handleApiResponse";
import { ClientFormData } from "../schemas/client-form-schema";
import { ActualizarClienteData } from "@/features/clients/schemas/client-form-schema";
import { Cliente, ClientesResponse } from "../types/server-types";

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
export const clientesApi = {
  // Obtener todos los clientes con paginación y búsqueda
  async obtenerClientes(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<ClientesResponse> {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.search) searchParams.set("search", params.search);

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/clientes?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<ClientesResponse>(response);
  },

  // Obtener cliente por secuencia
  async obtenerCliente(secuencia: number): Promise<Cliente> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/clientes/${secuencia}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<Cliente>(response);
  },

  // Crear nuevo cliente
  async crearCliente(data: ClientFormData): Promise<Cliente> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/clientes`, {
      method: "POST",
      headers: await getAuthHeaders(),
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
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/clientes/${id}`,
      {
        method: "PATCH",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );

    return handleApiResponse<Cliente>(response);
  },

  // Eliminar cliente
  async eliminarCliente(id: number): Promise<{ message: string }> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/clientes/${id}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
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
      list: (params: { page?: number; limit?: number; search?: string }) =>
        [...useClientesQueries().keys.lists(), params] as const,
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
