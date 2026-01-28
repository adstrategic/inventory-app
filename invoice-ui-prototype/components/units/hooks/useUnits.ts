import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  unidadesApi,
  useUnidadesQueries,
  type CrearUnidadData,
  type ActualizarUnidadData,
} from "@/lib/api/unidades";
import { useProductosQueries } from "@/features/products";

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
export function useUnit(sequence: number) {
  const queries = useUnidadesQueries();

  return useQuery({
    queryKey: queries.keys.detailBySequence(sequence),
    queryFn: () => unidadesApi.obtenerUnidad(sequence),
    enabled: !!sequence,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para obtener productos por unidad
export function useProductsByUnit(
  unitId: number,
  params?: {
    page?: number;
    search?: string;
  }
) {
  const queries = useUnidadesQueries();

  return useQuery({
    queryKey: queries.keys.productsByUnit(unitId, params),
    queryFn: () => unidadesApi.obtenerProductosPorUnidad(unitId, params),
    enabled: !!unitId,
    staleTime: 5 * 60 * 1000, // 5 minutos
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
  const productQueries = useProductosQueries();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ActualizarUnidadData }) =>
      unidadesApi.actualizarUnidad(id, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({
        queryKey: queries.keys.detailBySequence(updated.UMOrgSecuencia),
      });
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });

      queryClient.invalidateQueries({ queryKey: productQueries.keys.all });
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
