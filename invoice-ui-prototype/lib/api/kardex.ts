import { getSession } from "next-auth/react";
import handleApiResponse from "./handleApiResponse";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// --- Types for Kardex ---

export interface Kardex {
  KId: number;
  KInvcaruniId: number;
  KOrganizacionId: string;
  KAlmacenId: number;
  KExistenciaInicial: number;
  KEntradas: number;
  KValorEntradas: number;
  KSalidas: number;
  KValorSalidas: number;
  KExistenciaFin: number;
  KCostoUltimo: number;
  KCostoPromedio: number;
  KUltimoConteo: number;
  KExistenciaMin: number;
  KExistenciaMax: number;
  KTiempoReposicion: number;
  KNroTarjeta: string;
  KUltimoDetalle: string;
  KOrgSecuencia: number;
  invcaruni: {
    CKId: number;
    CKGrupoId: number;
    CKCodigo: number;
    CKDescripcion: string;
    CKReferencia: string;
    CKPrecioPublico: number;
    CKPrecioVenta1: number;
    CKPrecioVenta2: number;
    CKPorcenMargen: number;
    CKPorcenMargenTopeDesc: number;
    CKTopeDescuento: number;
    CKIva: number;
    CKExento: boolean;
    CKOrgSecuencia: number;
    grupo: {
      GId: number;
      GNro: number;
      GDescripcion: string;
      GOrgSecuencia: number;
    };
    unidadDeMedida: {
      UMId: number;
      UMDescripcion: string;
      UMSimbolo: string;
    };
  };
  almacen: {
    ALId: number;
    ALNombre: string;
    ALResponsable: string;
    ALDireccion: string;
    ALTelefono: string;
    ALCuentaContable: string;
    ALOrgSecuencia: number;
    ciudad: {
      CIId: number;
      CINombre: string;
      pais: {
        PAId: number;
        PANombre: string;
      };
    };
  };
}

export interface UpdateKardexSettingsData {
  KExistenciaMin?: number;
  KExistenciaMax?: number;
  KTiempoReposicion?: number;
  KNroTarjeta?: string;
  KUltimoDetalle?: string;
}

export interface KardexResponse {
  data: Kardex[];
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

export const kardexApi = {
  // Get kardex list (with optional search and filters)
  async getKardexList(params?: {
    page?: number;
    limit?: number;
    search?: string;
    almacenId?: number;
    productoId?: number;
  }): Promise<KardexResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.search) searchParams.set("search", params.search);
    if (params?.almacenId)
      searchParams.set("almacenId", params.almacenId.toString());
    if (params?.productoId)
      searchParams.set("productoId", params.productoId.toString());

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/kardex?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );
    return handleApiResponse<KardexResponse>(response);
  },

  // Get kardex by sequence
  async getKardexBySequence(sequence: number): Promise<Kardex> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/kardex/${sequence}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );
    return handleApiResponse<Kardex>(response);
  },

  // Update kardex settings
  async updateKardexSettings(
    sequence: number,
    data: UpdateKardexSettingsData
  ): Promise<Kardex> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/kardex/${sequence}`,
      {
        method: "PUT",
        headers: await getAuthHeaders(),
        body: JSON.stringify(data),
      }
    );
    return handleApiResponse<Kardex>(response);
  },
};

// --- React Query Keys ---

export const useKardexQueries = () => {
  return {
    keys: {
      all: ["kardex"] as const,
      lists: () => [...useKardexQueries().keys.all, "list"] as const,
      list: (params: {
        search?: string;
        almacenId?: number;
        productoId?: number;
        page?: number;
        limit?: number;
      }) => [...useKardexQueries().keys.lists(), params] as const,
      detailsBySequence: () =>
        [...useKardexQueries().keys.all, "detail"] as const,
      detailBySequence: (sequence: number) =>
        [...useKardexQueries().keys.detailsBySequence(), sequence] as const,
    },
  };
};
