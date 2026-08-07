import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  ExpenseCatalog,
  ExpenseCatalogResponse,
} from "../types/server-types";
import {
  ActualizarExpenseCatalogData,
  ExpenseCatalogFormData,
} from "../schemas/expenses-catalog-form-schema";

// --- Expense catalog API ---

export const catalogoGastosApi = {
  // Obtener lista de gastos con paginación y búsqueda
  async obtenerGastos(params?: {
    page?: number;
    search?: string;
  }): Promise<ExpenseCatalogResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.search) searchParams.set("search", params.search);

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/catalogo-gastos?${searchParams}`,
      {
        method: "GET",
      },
    );
    return handleApiResponse<ExpenseCatalogResponse>(response);
  },

  // Obtener un gasto por su secuencia
  async obtenerGasto(secuencia: number): Promise<ExpenseCatalog> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/catalogo-gastos/${secuencia}`,
      {
        method: "GET",
      },
    );
    return handleApiResponse<ExpenseCatalog>(response);
  },

  // Crear un nuevo gasto
  async crearGasto(data: ExpenseCatalogFormData): Promise<ExpenseCatalog> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/catalogo-gastos`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );
    return handleApiResponse<ExpenseCatalog>(response);
  },

  // Actualizar un gasto
  async actualizarGasto(
    id: number,
    data: ActualizarExpenseCatalogData,
  ): Promise<ExpenseCatalog> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/catalogo-gastos/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      },
    );
    return handleApiResponse<ExpenseCatalog>(response);
  },

  // Eliminar un gasto
  async eliminarGasto(id: number): Promise<{ message: string }> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/catalogo-gastos/${id}`,
      {
        method: "DELETE",
      },
    );
    if (response.status === 204) return { message: "Expense deleted" };
    return handleApiResponse<{ message: string }>(response);
  },
};

// --- React Query Keys ---

export const useCatalogoGastosQueries = () => {
  return {
    keys: {
      all: ["catalogo-gastos"] as const,
      lists: () => [...useCatalogoGastosQueries().keys.all, "list"] as const,
      list: (params: any) =>
        [...useCatalogoGastosQueries().keys.lists(), params] as const,
      detailsBySequence: () =>
        [...useCatalogoGastosQueries().keys.all, "detail"] as const,
      detailBySequence: (sequence: number) =>
        [
          ...useCatalogoGastosQueries().keys.detailsBySequence(),
          sequence,
        ] as const,
    },
  };
};
