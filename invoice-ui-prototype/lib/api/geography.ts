// lib/api/geography.ts
import { getSession } from "next-auth/react";
import handleApiResponse from "./handleApiResponse";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Tipos
export interface Pais {
  id: number;
  nombre: string;
  codigo: string;
  organizacionId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Estado {
  id: number;
  nombre: string;
  label: string;
  pais: Pais;
}

export interface Ciudad {
  id: number;
  nombre: string;
  estadoId: number;
  organizacionId: string | null;
  createdAt: string;
  updatedAt: string;
  estado: Estado;
  fromOrganization: boolean;
}

export interface CiudadCompleta {
  id: number;
  nombre: string;
  estadoId: number;
  organizacionId: string | null;
  createdAt: string;
  updatedAt: string;
  estado: {
    id: number;
    nombre: string;
    paisId: number;
    organizacionId: string | null;
    createdAt: string;
    updatedAt: string;
    pais: {
      id: number;
      nombre: string;
      codigo: string;
      organizacionId: string | null;
      createdAt: string;
      updatedAt: string;
    };
  };
}

export interface CrearPaisData {
  nombre: string;
  codigo: string;
}

export interface ActualizarPaisData extends Partial<CrearPaisData> {}

export interface CrearEstadoData {
  nombre: string;
  paisId: number;
}

export interface ActualizarEstadoData extends Partial<CrearEstadoData> {}

export interface CrearCiudadData {
  nombre: string;
  estadoId: number;
}

export interface ActualizarCiudadData extends Partial<CrearCiudadData> {}

export interface PaisesResponse {
  data: Pais[];
  pagination: {
    page: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface EstadosResponse {
  data: Estado[];
  pagination: {
    page: number;
    totalItems: number;
    totalPages: number;
  };
}

export interface CiudadesResponse {
  data: Ciudad[];
  pagination: {
    page: number;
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

// API Functions
export const geographyApi = {
  // --- API de Países ---

  // Obtener todos los países con paginación y búsqueda
  async obtenerPaises(params?: {
    page?: number;
    search?: string;
  }): Promise<Pais[]> {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.search) searchParams.set("q", params.search);

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/geography/paises?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<Pais[]>(response);
  },

  // Obtener país por ID
  async obtenerPais(id: number): Promise<Pais> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/geography/paises/${id}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<Pais>(response);
  },

  // Crear nuevo país
  async crearPais(data: CrearPaisData): Promise<Pais> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/geography/paises`,
      {
        method: "POST",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );

    return handleApiResponse<Pais>(response);
  },

  // Actualizar país
  async actualizarPais(id: number, data: ActualizarPaisData): Promise<Pais> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/geography/paises/${id}`,
      {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );

    return handleApiResponse<Pais>(response);
  },

  // Eliminar país
  async eliminarPais(id: number): Promise<{ message: string }> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/geography/paises/${id}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<{ message: string }>(response);
  },

  // --- API de Estados ---

  // Obtener todos los estados con paginación y búsqueda
  async obtenerEstados(params?: {
    page?: number;
    search?: string;
    paisId?: number;
  }): Promise<Estado[]> {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.search) searchParams.set("q", params.search);
    if (params?.paisId) searchParams.set("paisId", params.paisId.toString());

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/geography/estados?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    console.log(response);

    return handleApiResponse<Estado[]>(response);
  },

  // Obtener estado por ID
  async obtenerEstado(id: number): Promise<Estado> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/geography/estados/${id}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<Estado>(response);
  },

  // Crear nuevo estado
  async crearEstado(data: CrearEstadoData): Promise<Estado> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/geography/estados`,
      {
        method: "POST",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );

    return handleApiResponse<Estado>(response);
  },

  // Actualizar estado
  async actualizarEstado(
    id: number,
    data: ActualizarEstadoData
  ): Promise<Estado> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/geography/estados/${id}`,
      {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );

    return handleApiResponse<Estado>(response);
  },

  // Eliminar estado
  async eliminarEstado(id: number): Promise<{ message: string }> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/geography/estados/${id}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<{ message: string }>(response);
  },

  // --- API de Ciudades ---

  // Obtener todas las ciudades con paginación y búsqueda
  async obtenerCiudades(params?: {
    page?: number;
    search?: string;
    estadoId?: number;
  }): Promise<CiudadesResponse> {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.search) searchParams.set("search", params.search);
    if (params?.estadoId)
      searchParams.set("estadoId", params.estadoId.toString());

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/geography/ciudades?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<CiudadesResponse>(response);
  },

  // Obtener ciudad por ID
  async obtenerCiudad(id: number): Promise<Ciudad> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/geography/ciudades/${id}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<Ciudad>(response);
  },

  // Crear nueva ciudad
  async crearCiudad(data: CrearCiudadData): Promise<Ciudad> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/geography/ciudades`,
      {
        method: "POST",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );

    return handleApiResponse<Ciudad>(response);
  },

  // Actualizar ciudad
  async actualizarCiudad(
    id: number,
    data: ActualizarCiudadData
  ): Promise<Ciudad> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/geography/ciudades/${id}`,
      {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );

    return handleApiResponse<Ciudad>(response);
  },

  // Eliminar ciudad
  async eliminarCiudad(id: number): Promise<{ message: string }> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/geography/ciudades/${id}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<{ message: string }>(response);
  },

  // Buscar ciudades para autocompletado
  async buscarCiudades(query: string): Promise<CiudadCompleta[]> {
    if (!query || query.length < 2) {
      return [];
    }

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/geography/search/ciudades?q=${encodeURIComponent(
        query
      )}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<CiudadCompleta[]>(response);
  },
};

// Hook personalizado para usar con React Query/SWR
export const useGeographyQueries = () => {
  return {
    // Claves para React Query
    keys: {
      // Países
      paises: {
        all: ["paises"] as const,
        lists: () =>
          [...useGeographyQueries().keys.paises.all, "list"] as const,
        list: (params: { page?: number; limit?: number; search?: string }) =>
          [...useGeographyQueries().keys.paises.lists(), params] as const,
        details: () =>
          [...useGeographyQueries().keys.paises.all, "detail"] as const,
        detail: (id: number) =>
          [...useGeographyQueries().keys.paises.details(), id] as const,
      },
      // Estados
      estados: {
        all: ["estados"] as const,
        lists: () =>
          [...useGeographyQueries().keys.estados.all, "list"] as const,
        list: (params: {
          page?: number;
          limit?: number;
          search?: string;
          paisId?: number;
        }) => [...useGeographyQueries().keys.estados.lists(), params] as const,
        details: () =>
          [...useGeographyQueries().keys.estados.all, "detail"] as const,
        detail: (id: number) =>
          [...useGeographyQueries().keys.estados.details(), id] as const,
      },
      // Ciudades
      ciudades: {
        all: ["ciudades"] as const,
        lists: () =>
          [...useGeographyQueries().keys.ciudades.all, "list"] as const,
        list: (params: {
          page?: number;
          limit?: number;
          search?: string;
          estadoId?: number;
        }) => [...useGeographyQueries().keys.ciudades.lists(), params] as const,
        details: () =>
          [...useGeographyQueries().keys.ciudades.all, "detail"] as const,
        detail: (id: number) =>
          [...useGeographyQueries().keys.ciudades.details(), id] as const,
        search: (query: string) => ["ciudades", "search", query] as const,
      },
    },
  };
};

// Funciones utilitarias
export const geographyUtils = {
  // Formatear fecha
  formatearFecha: (fecha: string): string => {
    return new Date(fecha).toLocaleDateString("es-CO", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  },

  // Obtener jerarquía completa de ubicación
  obtenerJerarquiaCompleta: (ciudad: CiudadCompleta): string => {
    return `${ciudad.nombre}, ${ciudad.estado.nombre}, ${ciudad.estado.pais.nombre}`;
  },

  // Validar código de país (ISO 3166-1 alpha-2)
  validarCodigoPais: (codigo: string): boolean => {
    return /^[A-Z]{2}$/.test(codigo);
  },

  // Formatear código de país
  formatearCodigoPais: (codigo: string): string => {
    return codigo.toUpperCase();
  },
};

export default geographyApi;
