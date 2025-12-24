// Services
import { getSession } from "next-auth/react";
import handleApiResponse from "@/lib/api/handleApiResponse";
import { CreateVendedorData } from "../schemas/vendedor-form-schema";
import { UpdateVendedorData } from "../schemas/vendedor-form-schema";
import { Vendedor, VendedoresResponse } from "../types/server-types";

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
export const vendedoresApi = {
  // Obtener todos los vendedores con paginación y búsqueda
  async obtenerVendedores(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<VendedoresResponse> {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.search) searchParams.set("search", params.search);

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/vendedores?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<VendedoresResponse>(response);
  },

  // Obtener vendedor por secuencia
  async obtenerVendedor(secuencia: number): Promise<Vendedor> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/vendedores/${secuencia}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<Vendedor>(response);
  },

  // Crear nuevo vendedor
  async crearVendedor(data: CreateVendedorData): Promise<Vendedor> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/vendedores`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(data),
    });

    return handleApiResponse<Vendedor>(response);
  },

  // Actualizar vendedor
  // Supports partial updates (PATCH) - only sends changed fields
  async actualizarVendedor(
    id: number,
    data: UpdateVendedorData
  ): Promise<Vendedor> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/vendedores/${id}`,
      {
        method: "PATCH",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );

    return handleApiResponse<Vendedor>(response);
  },

  // Eliminar vendedor
  async eliminarVendedor(id: number): Promise<{ message: string }> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/vendedores/${id}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<{ message: string }>(response);
  },
};

// Hook personalizado para usar con React Query/SWR
export const useVendedoresQueries = () => {
  return {
    // Claves para React Query
    keys: {
      all: ["vendedores"] as const,
      lists: () => [...useVendedoresQueries().keys.all, "list"] as const,
      list: (params: { page?: number; limit?: number; search?: string }) =>
        [...useVendedoresQueries().keys.lists(), params] as const,
      details: () => [...useVendedoresQueries().keys.all, "detail"] as const,
      detail: (secuencia: number) =>
        [...useVendedoresQueries().keys.details(), secuencia] as const,
      detailBySequence: (secuencia: number) =>
        [
          ...useVendedoresQueries().keys.details(),
          "sequence",
          secuencia,
        ] as const,
    },
  };
};

export default vendedoresApi;
