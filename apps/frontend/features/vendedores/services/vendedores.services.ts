import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
// Services
import handleApiResponse from "@/lib/api/handleApiResponse";
import { CreateVendedorData } from "../schemas/vendedor-form-schema";
import { UpdateVendedorData } from "../schemas/vendedor-form-schema";
import { Vendedor, VendedoresResponse } from "../types/server-types";


// Función helper para obtener headers con autenticación

// API Functions
export const vendedoresApi = {
  // Obtener todos los vendedores con paginación y búsqueda
  async obtenerVendedores(params?: {
    page?: number;
    limit?: number;
    search?: string;
    sortBy?: "VNombre" | "VNitCedula" | "VTelefono" | "VCorreo";
    sortOrder?: "asc" | "desc";
  }): Promise<VendedoresResponse> {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.search) searchParams.set("search", params.search);
    if (params?.sortBy) searchParams.set("sortBy", params.sortBy);
    if (params?.sortOrder) searchParams.set("sortOrder", params.sortOrder);

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/vendedores?${searchParams}`,
      {
        method: "GET",
      }
    );

    return handleApiResponse<VendedoresResponse>(response);
  },

  // Obtener vendedor por secuencia
  async obtenerVendedor(secuencia: number): Promise<Vendedor> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/vendedores/${secuencia}`,
      {
        method: "GET",
      }
    );

    return handleApiResponse<Vendedor>(response);
  },

  // Crear nuevo vendedor
  async crearVendedor(data: CreateVendedorData): Promise<Vendedor> {
    const response = await apiFetch(`${API_BASE_URL}/api/inventario/vendedores`, {
      method: "POST",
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
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/vendedores/${id}`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    );

    return handleApiResponse<Vendedor>(response);
  },

  // Eliminar vendedor
  async eliminarVendedor(id: number): Promise<{ message: string }> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/vendedores/${id}`,
      {
        method: "DELETE",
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
      list: (params: {
        page?: number;
        limit?: number;
        search?: string;
        sortBy?: string;
        sortOrder?: "asc" | "desc";
      }) => [...useVendedoresQueries().keys.lists(), params] as const,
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
