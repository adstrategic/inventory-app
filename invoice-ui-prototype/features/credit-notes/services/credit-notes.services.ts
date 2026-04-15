import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import { CreditNote, CreditNotesResponse } from "../types/server-types";


// Función helper para obtener headers con autenticación

// API Functions
export const creditNotesApi = {
  // Obtener todos los credit notes con paginación y búsqueda
  async obtenerCreditNotes(params?: {
    page?: number;
    limit?: number;
    search?: string;
    fechaDesde?: string;
    fechaHasta?: string;
  }): Promise<CreditNotesResponse> {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.search) searchParams.set("search", params.search);
    if (params?.fechaDesde) searchParams.set("fechaDesde", params.fechaDesde);
    if (params?.fechaHasta) searchParams.set("fechaHasta", params.fechaHasta);

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/mov-cxc/credit-notes?${searchParams}`,
      {
        method: "GET",
      },
    );

    return handleApiResponse<CreditNotesResponse>(response);
  },

  // Obtener credit note por secuencia
  async obtenerCreditNote(secuencia: number): Promise<CreditNote> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/mov-cxc/credit-notes/${secuencia}`,
      {
        method: "GET",
      },
    );

    return handleApiResponse<CreditNote>(response);
  },
};

// Hook personalizado para usar con React Query
export const useCreditNotesQueries = () => {
  return {
    // Claves para React Query
    keys: {
      all: ["credit-notes"] as const,
      lists: () => [...useCreditNotesQueries().keys.all, "list"] as const,
      list: (params: {
        page?: number;
        limit?: number;
        search?: string;
        fechaDesde?: string;
        fechaHasta?: string;
      }) => [...useCreditNotesQueries().keys.lists(), params] as const,
      details: () => [...useCreditNotesQueries().keys.all, "detail"] as const,
      detailBySequence: (secuencia: number) =>
        [
          ...useCreditNotesQueries().keys.details(),
          "sequence",
          secuencia,
        ] as const,
    },
  };
};

export default creditNotesApi;
