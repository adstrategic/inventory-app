import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {
  creditNotesApi,
  useCreditNotesQueries,
} from "../services/credit-notes.services";
import { CreditNotesResponse } from "../types/server-types";

// Hook para obtener lista de credit notes
export function useCreditNotes(params?: {
  page?: number;
  search?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  enabled?: boolean;
  initialData?: CreditNotesResponse;
}) {
  const queries = useCreditNotesQueries();
  const { enabled = true, initialData, ...queryParams } = params || {};

  return useQuery({
    queryKey: queries.keys.list(queryParams),
    queryFn: () => creditNotesApi.obtenerCreditNotes(queryParams),
    enabled,
    initialData,
    placeholderData: keepPreviousData,
  });
}

// Hook para obtener un credit note específico
export function useCreditNote(sequence: number, enabled: boolean = true) {
  const queries = useCreditNotesQueries();

  return useQuery({
    queryKey: queries.keys.detailBySequence(sequence),
    queryFn: () => creditNotesApi.obtenerCreditNote(sequence),
    enabled: enabled && !!sequence,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}
