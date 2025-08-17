import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  gruposApi,
  useGruposQueries,
  type CrearGrupoData,
  type ActualizarGrupoData,
} from "@/lib/api/groups";
import { useProductosQueries } from "@/lib/api/productos";

// Hook para obtener lista de grupos
export function useGroups(params?: {
  page?: number;
  limit?: number;
  search?: string;
}) {
  const queries = useGruposQueries();

  return useQuery({
    queryKey: queries.keys.list(params || {}),
    queryFn: () => gruposApi.obtenerGrupos(params),
  });
}

export const useSiguienteNumeroGrupo = () => {
  const queries = useGruposQueries();
  return useQuery({
    queryKey: queries.keys.nextNumber(),
    queryFn: () => gruposApi.obtenerSiguienteNumero(),
    staleTime: 1 * 60 * 1000, // 1 minuto
  });
};

// Hook para obtener un grupo específico
export function useGroup(orgSecuencia: number) {
  const queries = useGruposQueries();

  return useQuery({
    queryKey: queries.keys.detailBySequence(orgSecuencia),
    queryFn: () => gruposApi.obtenerGrupo(orgSecuencia),
    enabled: !!orgSecuencia,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para obtener productos por grupo
export function useProductsByGroup(
  groupId: number,
  params?: {
    page?: number;
    search?: string;
  }
) {
  const queries = useGruposQueries();

  return useQuery({
    queryKey: queries.keys.productsByGroup(groupId, params),
    queryFn: () => gruposApi.obtenerProductosPorGrupo(groupId, params),
    enabled: !!groupId,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

// Hook para crear grupo
export function useCrearGrupo() {
  const queryClient = useQueryClient();
  const queries = useGruposQueries();

  return useMutation({
    mutationFn: (data: CrearGrupoData) => gruposApi.crearGrupo(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({ queryKey: queries.keys.nextNumber() });
    },
  });
}

// Hook para actualizar grupo
export function useActualizarGrupo() {
  const queryClient = useQueryClient();
  const queries = useGruposQueries();
  const productQueries = useProductosQueries();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ActualizarGrupoData }) =>
      gruposApi.actualizarGrupo(id, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({
        queryKey: queries.keys.detailBySequence(updated.GOrgSecuencia),
      });
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({ queryKey: queries.keys.nextNumber() });

      queryClient.invalidateQueries({ queryKey: productQueries.keys.all });
    },
  });
}

// Hook para eliminar grupo
export function useEliminarGrupo() {
  const queryClient = useQueryClient();
  const queries = useGruposQueries();

  return useMutation({
    mutationFn: (id: number) => gruposApi.eliminarGrupo(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({ queryKey: queries.keys.nextNumber() });
    },
  });
}
