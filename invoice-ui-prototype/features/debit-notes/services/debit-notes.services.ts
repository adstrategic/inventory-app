import { getSession } from "next-auth/react";
import handleApiResponse from "@/lib/api/handleApiResponse";
import { DebitNote, DebitNotesResponse } from "../types/server-types";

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

    const response = await fetch(
      `${API_BASE_URL}/api/inventario/mov-cxc/debit-notes?${searchParams}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
      }
    );

    return handleApiResponse<DebitNotesResponse>(response);
  },

  // Obtener debit note por secuencia
  async obtenerDebitNote(secuencia: number): Promise<DebitNote> {
    const response = await fetch(
      `${API_BASE_URL}/api/inventario/mov-cxc/debit-notes/${secuencia}`,
      {
        method: "GET",
        headers: await getAuthHeaders(),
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
