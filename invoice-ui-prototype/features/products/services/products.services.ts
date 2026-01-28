import { getSession } from "next-auth/react";
import handleApiResponse from "@/lib/api/handleApiResponse";
import type {
  Producto,
  ProductosResponse,
  Grupo,
  GruposResponse,
  Unidad,
  UnidadesResponse,
} from "../types/server-types";
import {
  ActualizarProductoData,
  ProductFormData,
} from "../schemas/product-form-schema";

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

// --- Productos API ---

export const productosApi = {
  // Obtener lista de productos con paginación y filtros
  async obtenerProductos(params?: {
    page?: number;
    search?: string;
    grupoId?: number;
    grupoNro?: number;
    unidadId?: number;
    excludeGrupoNro?: number;
    parentOnly?: boolean;
  }): Promise<ProductosResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.search) searchParams.set("search", params.search);
    if (params?.grupoId) searchParams.set("grupoId", params.grupoId.toString());
    if (params?.grupoNro)
      searchParams.set("grupoNro", params.grupoNro.toString());
    if (params?.unidadId)
      searchParams.set("unidadId", params.unidadId.toString());
    if (params?.excludeGrupoNro)
      searchParams.set("excludeGrupoNro", params.excludeGrupoNro.toString());
    if (params?.parentOnly !== undefined)
      searchParams.set("parentOnly", params.parentOnly.toString());

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/productos?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );
    return handleApiResponse<ProductosResponse>(response);
  },

  // Obtener un producto por su ID
  async obtenerProducto(secuencia: number): Promise<Producto> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/productos/${secuencia}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );
    return handleApiResponse<Producto>(response);
  },

  // Crear un nuevo producto
  async crearProducto(data: ProductFormData): Promise<Producto> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/productos`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleApiResponse<Producto>(response);
  },

  // Actualizar un producto
  async actualizarProducto(
    id: number,
    data: ActualizarProductoData
  ): Promise<Producto> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/productos/${id}`,
      {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );
    return handleApiResponse<Producto>(response);
  },

  // Eliminar un producto
  async eliminarProducto(id: number): Promise<{ message: string }> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/productos/${id}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      }
    );
    // DELETE exitoso no devuelve cuerpo, handleApiResponse podría fallar.
    // Asumimos que un 204 (No Content) es éxito.
    if (response.status === 204) return { message: "Producto eliminado" };
    return handleApiResponse<{ message: string }>(response);
  },
};

// --- React Query Keys ---

export const useProductosQueries = () => {
  return {
    keys: {
      all: ["productos"] as const,
      lists: () => [...useProductosQueries().keys.all, "list"] as const,
      list: (params: any) =>
        [...useProductosQueries().keys.lists(), params] as const,
      detailsBySequence: () =>
        [...useProductosQueries().keys.all, "detail"] as const,
      detailBySequence: (sequence: number) =>
        [...useProductosQueries().keys.detailsBySequence(), sequence] as const,
      siguienteCodigo: (grupoId: number) =>
        ["productos", "siguienteCodigo", grupoId] as const,
    },
  };
};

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

export const useUnidadesQueries = () => {
  return {
    keys: {
      all: ["unidades"] as const,
      lists: () => [...useUnidadesQueries().keys.all, "list"] as const,
      list: (params: { search?: string }) =>
        [...useUnidadesQueries().keys.lists(), params] as const,
      detailsBySequence: () =>
        [...useUnidadesQueries().keys.all, "detail"] as const,
      detailBySequence: (sequence: number) =>
        [...useUnidadesQueries().keys.detailsBySequence(), sequence] as const,
      products: () => [...useUnidadesQueries().keys.all, "products"] as const,
      productsByUnit: (
        unitId: number,
        params?: { page?: number; search?: string }
      ) => [...useUnidadesQueries().keys.products(), unitId, params] as const,
    },
  };
};

// --- Funciones Utilitarias ---
export const productosUtils = {
  // Formatear el código de producto con ceros a la izquierda
  formatCodigo: (codigo: number, longitud: number = 5): string => {
    return String(codigo).padStart(longitud, "0");
  },
};
