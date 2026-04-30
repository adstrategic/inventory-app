import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { debitNotesApi, useDebitNotesQueries } from "../services/debit-notes.services";
import { DebitNotesResponse } from "../types/server-types";

// Hook para obtener lista de debit notes
export function useDebitNotes(params?: {
  page?: number;
  search?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  enabled?: boolean;
  initialData?: DebitNotesResponse;
}) {
  const queries = useDebitNotesQueries();
  const { enabled = true, initialData, ...queryParams } = params || {};

  return useQuery({
    queryKey: queries.keys.list(queryParams),
    queryFn: () => debitNotesApi.obtenerDebitNotes(queryParams),
    enabled,
    initialData,
    placeholderData: keepPreviousData,
  });
}

// Hook para obtener un debit note específico
export function useDebitNote(sequence: number, enabled: boolean = true) {
  const queries = useDebitNotesQueries();

  return useQuery({
    queryKey: queries.keys.detailBySequence(sequence),
    queryFn: () => debitNotesApi.obtenerDebitNote(sequence),
    enabled: enabled && !!sequence,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}
