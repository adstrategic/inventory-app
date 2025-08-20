import { getSession } from "next-auth/react";
import handleApiResponse from "./handleApiResponse";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// --- Types for Movement Types ---

export interface TipoMovimiento {
  TId: number;
  TTipo: number;
  TClase: number;
  TOrgSecuencia: number;
  TDescripcion: string;
  TAbreviatura: string;
  TAfecta: boolean;
  TPedido: boolean;
  TFactura: boolean;
  TProv: boolean;
  TRequiere: boolean;
}

export interface CrearTipoMovimientoData {
  TTipo: number;
  TClase: number;
  TDescripcion: string;
  TAbreviatura: string;
  TAfecta: boolean;
  TPedido: boolean;
  TFactura: boolean;
  TProv: boolean;
  TRequiere: boolean;
}

export interface ActualizarTipoMovimientoData
  extends Partial<CrearTipoMovimientoData> {}

export interface TiposMovimientoResponse {
  data: TipoMovimiento[];
  pagination: {
    page: number;
    totalItems: number;
    totalPages: number;
  };
}

// Helper function to get authentication headers
async function getAuthHeaders(): Promise<HeadersInit> {
  const session = await getSession();
  if (!session?.accessToken) {
    throw new Error("No active session");
  }
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${session.accessToken}`,
  };
}

export const tmovkarApi = {
  // Get list of movement types (with optional search)
  async obtenerTiposMovimiento(params?: {
    page?: number;
    search?: string;
    limit?: number;
  }): Promise<TiposMovimientoResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.search) searchParams.set("search", params.search);
    if (params?.limit) searchParams.set("limit", params.limit.toString());

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/tmovkar?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );
    return handleApiResponse<TiposMovimientoResponse>(response);
  },

  async obtenerTipoMovimiento(orgSecuencia: number): Promise<TipoMovimiento> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/tmovkar/${orgSecuencia}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );
    return handleApiResponse<TipoMovimiento>(response);
  },

  // Create a new movement type
  async crearTipoMovimiento(
    data: CrearTipoMovimientoData
  ): Promise<TipoMovimiento> {
    const response = await fetch(`${API_BASE_URL}/api/inventario/tmovkar`, {
      method: "POST",
      headers: await getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return handleApiResponse<TipoMovimiento>(response);
  },

  // Update a movement type
  async actualizarTipoMovimiento(
    id: number,
    data: ActualizarTipoMovimientoData
  ): Promise<TipoMovimiento> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/tmovkar/${id}`,
      {
        method: "PATCH",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );
    return handleApiResponse<TipoMovimiento>(response);
  },

  // Delete a movement type
  async eliminarTipoMovimiento(id: number): Promise<void> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/tmovkar/${id}`,
      {
        method: "DELETE",
        headers: await getAuthHeaders(),
      }
    );
    // A successful DELETE returns 204 No Content, no body to parse.
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || "Error deleting movement type");
    }
  },
};

// --- React Query Keys ---

export const useTmovkarQueries = () => {
  return {
    keys: {
      all: ["tmovkar"] as const,
      lists: () => [...useTmovkarQueries().keys.all, "list"] as const,
      list: (params: { search?: string; page?: number; limit?: number }) =>
        [...useTmovkarQueries().keys.lists(), params] as const,
      detailsBySequence: () =>
        [...useTmovkarQueries().keys.all, "detail"] as const,
      detailBySequence: (sequence: number) =>
        [...useTmovkarQueries().keys.detailsBySequence(), sequence] as const,
    },
  };
};
