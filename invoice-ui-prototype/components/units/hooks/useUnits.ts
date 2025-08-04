import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  unidadesApi,
  useUnidadesQueries,
  type CrearUnidadData,
  type ActualizarUnidadData,
} from "@/lib/api/unidades";

// Hook para obtener lista de unidades
export function useUnits(params?: {
  page?: number;
  limit?: number;
  search?: string;
}) {
  const queries = useUnidadesQueries();

  return useQuery({
    queryKey: queries.keys.list(params || {}),
    queryFn: () => unidadesApi.obtenerUnidades(params),
  });
}

// Hook para obtener una unidad específica
export function useUnit(id: number) {
  const queries = useUnidadesQueries();

  return useQuery({
    queryKey: queries.keys.detail(id),
    queryFn: () => unidadesApi.obtenerUnidad(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear unidad
export function useCrearUnidad() {
  const queryClient = useQueryClient();
  const queries = useUnidadesQueries();

  return useMutation({
    mutationFn: (data: CrearUnidadData) => unidadesApi.crearUnidad(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para actualizar unidad
export function useActualizarUnidad() {
  const queryClient = useQueryClient();
  const queries = useUnidadesQueries();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ActualizarUnidadData }) =>
      unidadesApi.actualizarUnidad(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queries.keys.detail(id) });
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para eliminar unidad
export function useEliminarUnidad() {
  const queryClient = useQueryClient();
  const queries = useUnidadesQueries();

  return useMutation({
    mutationFn: (id: number) => unidadesApi.eliminarUnidad(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}
