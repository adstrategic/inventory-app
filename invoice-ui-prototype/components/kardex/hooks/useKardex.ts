import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  kardexApi,
  useKardexQueries,
  type UpdateKardexSettingsData,
} from "@/lib/api/kardex";

// Hook to get kardex list
export function useKardex(params?: {
  page?: number;
  limit?: number;
  search?: string;
  almacenId?: number;
  productoId?: number;
}) {
  const queries = useKardexQueries();

  return useQuery({
    queryKey: queries.keys.list(params || {}),
    queryFn: () => kardexApi.getKardexList(params),
  });
}

// Hook to get a specific kardex record
export function useKardexBySequence(sequence: number) {
  const queries = useKardexQueries();

  return useQuery({
    queryKey: queries.keys.detailBySequence(sequence),
    queryFn: () => kardexApi.getKardexBySequence(sequence),
    enabled: !!sequence,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

// Hook to update kardex settings
export function useUpdateKardexSettings() {
  const queryClient = useQueryClient();
  const queries = useKardexQueries();

  return useMutation({
    mutationFn: ({
      sequence,
      data,
    }: {
      sequence: number;
      data: UpdateKardexSettingsData;
    }) => kardexApi.updateKardexSettings(sequence, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({
        queryKey: queries.keys.detailBySequence(updated.KOrgSecuencia),
      });
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}
