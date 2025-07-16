// lib/api/proveedores.ts
import { getSession } from "next-auth/react";
import handleApiResponse from "./handleApiResponse";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Tipos
export interface Proveedor {
  id: string;
  descripcion: string;
  responsable: string;
  direccion: string;
  telefono: string;
  retencion: string;
  correo: string;
  activa: boolean;
  nro: string;
  // fechaIngreso: string;
  // acumMes: number;
  // acumAno: number;
  ciudad: {
    id: number;
    nombre: string;
    estado: string;
    pais: string;
  };
  // pedidosRecientes?: PedidoReciente[];
}

// export interface PedidoReciente {
//   secuencial: number;
//   fechaPedido: string;
//   cantidadPedida: number;
//   valorUnitario: number;
//   producto: {
//     descripcion: string;
//     referencia: string;
//   };
// }

export interface Ciudad {
  id: number;
  nombre: string;
  estado: string;
  pais: string;
  label: string;
}

export interface CrearProveedorData {
  descripcion: string;
  responsable: string;
  direccion: string;
  ciudadId: number;
  telefono: string;
  retencion?: string;
}

export interface ActualizarProveedorData extends Partial<CrearProveedorData> {}

export interface ProveedoresResponse {
  proveedores: Proveedor[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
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

// API Functions
export const proveedoresApi = {
  // Obtener todos los proveedores con paginación y búsqueda
  async obtenerProveedores(params?: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<ProveedoresResponse> {
    const searchParams = new URLSearchParams();

    console.log(API_BASE_URL);

    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.search) searchParams.set("search", params.search);

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/proveedores?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    console.log(response);

    return handleApiResponse<ProveedoresResponse>(response);
  },

  // Obtener proveedor por ID
  async obtenerProveedor(id: string): Promise<Proveedor> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/proveedores/${id}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<Proveedor>(response);
  },

  // Crear nuevo proveedor
  async crearProveedor(data: CrearProveedorData): Promise<Proveedor> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/proveedores`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(data),
    });

    return handleApiResponse<Proveedor>(response);
  },

  // Actualizar proveedor
  async actualizarProveedor(
    id: string,
    data: ActualizarProveedorData
  ): Promise<Proveedor> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/proveedores/${id}`,
      {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );

    return handleApiResponse<Proveedor>(response);
  },

  // Eliminar proveedor
  async eliminarProveedor(id: string): Promise<{ message: string }> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/proveedores/${id}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<{ message: string }>(response);
  },

  // Buscar ciudades para autocompletado
  async buscarCiudades(query: string): Promise<Ciudad[]> {
    if (!query || query.length < 2) {
      return [];
    }

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/proveedores/search/ciudades?q=${encodeURIComponent(
        query
      )}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<Ciudad[]>(response);
  },
};

// Hook personalizado para usar con React Query/SWR
export const useProveedoresQueries = () => {
  return {
    // Claves para React Query
    keys: {
      all: ["proveedores"] as const,
      lists: () => [...useProveedoresQueries().keys.all, "list"] as const,
      list: (params: { page?: number; limit?: number; search?: string }) =>
        [...useProveedoresQueries().keys.lists(), params] as const,
      details: () => [...useProveedoresQueries().keys.all, "detail"] as const,
      detail: (id: string) =>
        [...useProveedoresQueries().keys.details(), id] as const,
      ciudades: (query: string) => ["ciudades", query] as const,
    },
  };
};

// Funciones utilitarias
export const proveedoresUtils = {
  // Formatear número de teléfono para mostrar
  formatearTelefono: (telefono: string): string => {
    const cleaned = telefono.replace(/\D/g, "");
    if (cleaned.length === 10) {
      return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(
        6
      )}`;
    }
    return telefono;
  },

  // Validar número de teléfono
  validarTelefono: (telefono: string): boolean => {
    const cleaned = telefono.replace(/\D/g, "");
    return cleaned.length >= 7 && cleaned.length <= 11;
  },

  // Formatear fecha
  formatearFecha: (fecha: string): string => {
    return new Date(fecha).toLocaleDateString("es-CO", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  },

  // Formatear moneda
  formatearMoneda: (valor: number): string => {
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: "COP",
      minimumFractionDigits: 0,
    }).format(valor);
  },
};

export default proveedoresApi;
