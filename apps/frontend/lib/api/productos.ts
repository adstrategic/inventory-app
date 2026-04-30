import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "./handleApiResponse";
import { Grupo } from "./groups";
import { Unidad } from "./unidades";

interface ProductOriginCountry {
  id: number;
  nombre: string;
}

// --- Tipos para Productos ---

export interface Producto {
  CKId: number;
  CKOrganizacionId: string;
  CKOrgSecuencia: number;
  CKGrupoId: number;
  CKCodigo: number;
  CKDescripcion: string;
  CKOrigenId: number;
  CKUnidadMedidaId: number;
  CKPrecioPublico: number;
  CKPrecioVenta1: number;
  CKPrecioVenta2: number;
  CKPorcenMargen: number;
  CKTopeDescuento: number;
  CKPorcenMargenTopeDesc: number;
  CKIva: number;
  CKPesoPromedioKg: number;
  CKExento: boolean;
  grupo: Grupo;
  unidadDeMedida: Unidad;
  origenPais: ProductOriginCountry;
}

export interface CrearProductoData {
  CKGrupoId: number;
  CKDescripcion: string;
  CKOrigenId: number;
  CKUnidadMedidaId: number;
  CKPrecioPublico: number;
  CKPrecioVenta1: number;
  CKPrecioVenta2: number;
  CKPorcenMargen: number;
  CKPorcenMargenTopeDesc: number;
  CKTopeDescuento: number;
  CKIva?: number;
  CKExento?: boolean;
}

export interface ActualizarProductoData extends Partial<CrearProductoData> {}

export interface ProductosResponse {
  data: Producto[];
  pagination: {
    page: number;
    totalItems: number;
    totalPages: number;
  };
}

// --- API Client ---

// Función helper para obtener headers con autenticación

export const productosApi = {
  // Obtener lista de productos con paginación y filtros
  async obtenerProductos(params?: {
    page?: number;
    search?: string;
    grupoId?: number;
    grupoNro?: number;
    paisId?: number;
    unidadId?: number;
    excludeGrupoNro?: number;
  }): Promise<ProductosResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.search) searchParams.set("search", params.search);
    if (params?.grupoId) searchParams.set("grupoId", params.grupoId.toString());
    if (params?.grupoNro)
      searchParams.set("grupoNro", params.grupoNro.toString());
    if (params?.paisId) searchParams.set("paisId", params.paisId.toString());
    if (params?.unidadId)
      searchParams.set("unidadId", params.unidadId.toString());
    if (params?.excludeGrupoNro)
      searchParams.set("excludeGrupoNro", params.excludeGrupoNro.toString());

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/productos?${searchParams}`,
      {
        method: "GET",
      }
    );
    return handleApiResponse<ProductosResponse>(response);
  },

  // Obtener un producto por su ID
  async obtenerProducto(secuencia: number): Promise<Producto> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/productos/${secuencia}`,
      {
        method: "GET",
      }
    );
    return handleApiResponse<Producto>(response);
  },

  // Crear un nuevo producto
  async crearProducto(data: CrearProductoData): Promise<Producto> {
    const response = await apiFetch(`${API_BASE_URL}/api/inventario/productos`, {
      method: "POST",
      body: JSON.stringify(data),
    });
    return handleApiResponse<Producto>(response);
  },

  // Actualizar un producto
  async actualizarProducto(
    id: number,
    data: ActualizarProductoData
  ): Promise<Producto> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/productos/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(data),
      }
    );
    return handleApiResponse<Producto>(response);
  },

  // Eliminar un producto
  async eliminarProducto(id: number): Promise<{ message: string }> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/productos/${id}`,
      {
        method: "DELETE",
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

// --- Funciones Utilitarias ---
export const productosUtils = {
  // Formatear el código de producto con ceros a la izquierda
  formatCodigo: (codigo: number, longitud: number = 5): string => {
    return String(codigo).padStart(longitud, "0");
  },
};
