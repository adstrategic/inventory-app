import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  gruposApi,
  useGruposQueries,
  type CrearGrupoData,
  type ActualizarGrupoData,
} from "@/lib/api/groups";

// Hook para obtener lista de grupos
export function useGroups(params?: { page?: number; search?: string }) {
  const queries = useGruposQueries();

  return useQuery({
    queryKey: queries.keys.list(params || {}),
    queryFn: () => gruposApi.obtenerGrupos(params),
  });
}

// Hook para obtener un grupo específico
export function useGroup(id: number) {
  const queries = useGruposQueries();

  return useQuery({
    queryKey: queries.keys.detail(id),
    queryFn: () => gruposApi.obtenerGrupo(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutos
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
    },
  });
}

// Hook para actualizar grupo
export function useActualizarGrupo() {
  const queryClient = useQueryClient();
  const queries = useGruposQueries();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ActualizarGrupoData }) =>
      gruposApi.actualizarGrupo(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queries.keys.detail(id) });
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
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
    },
  });
}
