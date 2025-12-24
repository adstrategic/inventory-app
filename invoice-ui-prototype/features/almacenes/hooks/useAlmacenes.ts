// hooks/useAlmacenes.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { keepPreviousData } from "@tanstack/react-query";
import { almacenesApi, useAlmacenesQueries } from "../services/almacenes.services";
import { AlmacenesResponse } from "../types/server-types";
import { AlmacenFormData } from "../schemas/almacen-form-schema";
import { ActualizarAlmacenData } from "../schemas/almacen-form-schema";

// Hook para obtener lista de almacenes
export function useAlmacenes(params?: {
  page?: number;
  limit?: number;
  search?: string;
  enabled?: boolean;
  initialData?: AlmacenesResponse;
}) {
  const queries = useAlmacenesQueries();
  const { enabled = true, initialData, ...queryParams } = params || {};

  return useQuery({
    queryKey: queries.keys.list(queryParams),
    queryFn: () => almacenesApi.obtenerAlmacenes(queryParams),
    enabled,
    initialData,
    placeholderData: keepPreviousData,
  });
}

// Hook para obtener un almacén específico
export function useAlmacen(sequence: number, enabled: boolean = true) {
  const queries = useAlmacenesQueries();

  return useQuery({
    queryKey: queries.keys.detailBySequence(sequence),
    queryFn: () => almacenesApi.obtenerAlmacen(sequence),
    enabled: enabled && !!sequence,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear almacén
export function useCrearAlmacen() {
  const queryClient = useQueryClient();
  const queries = useAlmacenesQueries();

  return useMutation({
    mutationFn: (data: AlmacenFormData) => almacenesApi.crearAlmacen(data),
    onSuccess: () => {
      // Invalidar todas las listas de almacenes
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para actualizar almacén
// Supports partial data for PATCH optimization (only changed fields)
export function useActualizarAlmacen() {
  const queryClient = useQueryClient();
  const queries = useAlmacenesQueries();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ActualizarAlmacenData }) =>
      almacenesApi.actualizarAlmacen(id, data),
    onSuccess: (updated) => {
      // Invalidar el almacén específico y las listas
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
    mutationFn: ({ id, sequence }: { id: number; sequence: number }) =>
      almacenesApi.eliminarAlmacen(id),
    onSuccess: (_, variables) => {
      // Invalidar todas las listas
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });

      // Invalidar el detalle específico si se conoce el sequence
      if (variables.sequence) {
        queryClient.invalidateQueries({
          queryKey: queries.keys.detailBySequence(variables.sequence),
        });
      }
    },
  });
}

