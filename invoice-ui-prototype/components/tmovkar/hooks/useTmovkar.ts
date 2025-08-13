import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { tmovkarApi, useTmovkarQueries } from "@/lib/api/tmovkar";

export function useTiposMovimiento(params?: {
  search?: string;
  page?: number;
  limit?: number;
}) {
  const queries = useTmovkarQueries();

  return useQuery({
    queryKey: queries.keys.list(params || {}),
    queryFn: () => tmovkarApi.obtenerTiposMovimiento(params),
  });
}

export function useTipoMovimiento(TOrgSecuencia: number) {
  const queries = useTmovkarQueries();

  return useQuery({
    queryKey: queries.keys.detailBySequence(TOrgSecuencia),
    queryFn: () => tmovkarApi.obtenerTipoMovimiento(TOrgSecuencia),
    enabled: !!TOrgSecuencia,
    staleTime: 10 * 60 * 1000,
  });
}

export function useCrearTipoMovimiento() {
  const queryClient = useQueryClient();
  const queries = useTmovkarQueries();

  return useMutation({
    mutationFn: (data: any) => tmovkarApi.crearTipoMovimiento(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

export function useActualizarTipoMovimiento() {
  const queryClient = useQueryClient();
  const queries = useTmovkarQueries();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) =>
      tmovkarApi.actualizarTipoMovimiento(id, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({
        queryKey: queries.keys.detailBySequence(updated.TOrgSecuencia),
      });
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

export function useEliminarTipoMovimiento() {
  const queryClient = useQueryClient();
  const queries = useTmovkarQueries();

  return useMutation({
    mutationFn: (id: number) => tmovkarApi.eliminarTipoMovimiento(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}
