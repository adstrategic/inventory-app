import { apiFetch, API_BASE_URL } from "@/lib/api-fetch";
import handleApiResponse from "@/lib/api/handleApiResponse";
import { DebitNote, DebitNotesResponse } from "../types/server-types";


// Función helper para obtener headers con autenticación

// API Functions
export const debitNotesApi = {
  // Obtener todos los debit notes con paginación y búsqueda
  async obtenerDebitNotes(params?: {
    page?: number;
    limit?: number;
    search?: string;
    fechaDesde?: string;
    fechaHasta?: string;
  }): Promise<DebitNotesResponse> {
    const searchParams = new URLSearchParams();

    if (params?.page) searchParams.set("page", params.page.toString());
    if (params?.limit) searchParams.set("limit", params.limit.toString());
    if (params?.search) searchParams.set("search", params.search);
    if (params?.fechaDesde)
      searchParams.set("fechaDesde", params.fechaDesde);
    if (params?.fechaHasta)
      searchParams.set("fechaHasta", params.fechaHasta);

    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/mov-cxc/debit-notes?${searchParams}`,
      {
        method: "GET",
      }
    );

    return handleApiResponse<DebitNotesResponse>(response);
  },

  // Obtener debit note por secuencia
  async obtenerDebitNote(secuencia: number): Promise<DebitNote> {
    const response = await apiFetch(
      `${API_BASE_URL}/api/inventario/mov-cxc/debit-notes/${secuencia}`,
      {
        method: "GET",
      }
    );

    return handleApiResponse<DebitNote>(response);
  },
};

// Hook personalizado para usar con React Query
export const useDebitNotesQueries = () => {
  return {
    // Claves para React Query
    keys: {
      all: ["debit-notes"] as const,
      lists: () => [...useDebitNotesQueries().keys.all, "list"] as const,
      list: (params: {
        page?: number;
        limit?: number;
        search?: string;
        fechaDesde?: string;
        fechaHasta?: string;
      }) => [...useDebitNotesQueries().keys.lists(), params] as const,
      details: () => [...useDebitNotesQueries().keys.all, "detail"] as const,
      detailBySequence: (secuencia: number) =>
        [
          ...useDebitNotesQueries().keys.details(),
          "sequence",
          secuencia,
        ] as const,
    },
  };
};

export default debitNotesApi;
