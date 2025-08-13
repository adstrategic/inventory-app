import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  almacenesApi,
  useAlmacenesQueries,
  type CrearAlmacenData,
  type ActualizarAlmacenData,
} from "@/lib/api/almacenes";

// Hook para obtener lista de almacenes
export function useAlmacenes(params?: {
  page?: number;
  limit?: number;
  search?: string;
}) {
  const queries = useAlmacenesQueries();

  return useQuery({
    queryKey: queries.keys.list(params || {}),
    queryFn: () => almacenesApi.obtenerAlmacenes(params),
  });
}

// Hook para obtener un almacén específico
export function useAlmacen(ALOrgSecuencia: number) {
  const queries = useAlmacenesQueries();

  return useQuery({
    queryKey: queries.keys.detailBySequence(ALOrgSecuencia),
    queryFn: () => almacenesApi.obtenerAlmacen(ALOrgSecuencia),
    enabled: !!ALOrgSecuencia,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear almacén
export function useCrearAlmacen() {
  const queryClient = useQueryClient();
  const queries = useAlmacenesQueries();

  return useMutation({
    mutationFn: (data: CrearAlmacenData) => almacenesApi.crearAlmacen(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para actualizar almacén
export function useActualizarAlmacen() {
  const queryClient = useQueryClient();
  const queries = useAlmacenesQueries();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ActualizarAlmacenData }) =>
      almacenesApi.actualizarAlmacen(id, data),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({
        queryKey: queries.keys.detailBySequence(updated.ALOrgSecuencia),
      });
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para eliminar almacén
export function useEliminarAlmacen() {
  const queryClient = useQueryClient();
  const queries = useAlmacenesQueries();

  return useMutation({
    mutationFn: (id: number) => almacenesApi.eliminarAlmacen(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}
