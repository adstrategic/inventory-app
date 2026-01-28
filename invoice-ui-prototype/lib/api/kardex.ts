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
  KLValorCostoUltimo: number;
  KLValorCostoPromedio: number;
  KFechaUltimoConteo?: string;
  KUltimoConteo?: number;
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
      UMNombre: string;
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
      id: number;
      nombre: string;
      estado: {
        id: number;
        nombre: string;
        pais: {
          id: number;
          nombre: string;
        };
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

// --- Types for KardexLote ---

export interface KardexLote {
  KLId: number;
  KLKardexId: number;
  KLCiudadId: number;
  KLOrganizacionId: string;
  KLInvcaruniId: number;
  KAlmacenId: number;
  KLLote: number;
  KLExistenciaInicial: number;
  KLEntradas: number;
  KLValorEntradas: number;
  KLSalidas: number;
  KLValorSalidas: number;
  KLExistenciaFin: number;
  KLCostoUltimo: number;
  KLCostoPromedio: number;
  KLValorCostoUltimo: number;
  KLValorCostoPromedio: number;
  KLFechaUltimaEntrada: string;
  KLFechaUltimoConteo?: string;
  KUltimoConteo?: number;
  creadoOModificado: string;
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
      UMNombre: string;
    };
  };
  usuario: string;
  ciudad: {
    id: number;
    nombre: string;
    estado: {
      id: number;
      nombre: string;
      pais: {
        id: number;
        nombre: string;
      };
    };
  };
}

export interface KardexLoteResponse {
  data: KardexLote[];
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

    console.log("response", response);

    // console.log("response.json()", await response.json());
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

  // Get kardex lotes by kardex ID
  async getKardexLotesByKardexId(
    kardexId: number,
    params?: {
      page?: number;
      limit?: number;
      search?: string;
      ciudadId?: number;
    }
  ): Promise<KardexLoteResponse> {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.search) searchParams.set("search", params.search);
    if (params?.ciudadId)
      searchParams.set("ciudadId", params.ciudadId.toString());

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/kardex/${kardexId}/lotes?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<KardexLoteResponse>(response);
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
      // KardexLote keys
      lotes: () => [...useKardexQueries().keys.all, "lotes"] as const,
      lotesByKardexId: (kardexId: number) =>
        [...useKardexQueries().keys.lotes(), kardexId] as const,
      lotesList: (
        kardexId: number,
        params: {
          search?: string;
          ciudadId?: number;
          page?: number;
          limit?: number;
        }
      ) =>
        [
          ...useKardexQueries().keys.lotesByKardexId(kardexId),
          "list",
          params,
        ] as const,
    },
  };
};
