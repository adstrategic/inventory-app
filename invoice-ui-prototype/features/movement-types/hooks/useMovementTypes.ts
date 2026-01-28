// hooks/useMovementTypes.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { keepPreviousData } from "@tanstack/react-query";
import {
  movementTypesApi,
  useMovementTypesQueries,
} from "../services/movement-types.services";
import { TiposMovimientoResponse } from "../types/server-types";
import {
  MovementTypeFormData,
  ActualizarMovementTypeData,
} from "../schemas/movement-type-schema";

// Hook para obtener lista de tipos de movimiento
export function useMovementTypes(params?: {
  page?: number;
  search?: string;
  enabled?: boolean;
  initialData?: TiposMovimientoResponse; // Opcional: datos iniciales para React Query
}) {
  const queries = useMovementTypesQueries();
  const { enabled = true, initialData, ...queryParams } = params || {};

  return useQuery({
    queryKey: queries.keys.list(queryParams),
    queryFn: () => movementTypesApi.obtenerTiposMovimiento(queryParams),
    enabled,
    initialData, // Solo se usa si se proporciona
    placeholderData: keepPreviousData,
  });
}

// Hook para obtener un tipo de movimiento específico
export function useMovementType(sequence: number, enabled: boolean = true) {
  const queries = useMovementTypesQueries();

  return useQuery({
    queryKey: queries.keys.detailBySequence(sequence),
    queryFn: () => movementTypesApi.obtenerTipoMovimiento(sequence),
    enabled: enabled && !!sequence,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear tipo de movimiento
export function useCrearMovementType() {
  const queryClient = useQueryClient();
  const queries = useMovementTypesQueries();

  return useMutation({
    mutationFn: (data: MovementTypeFormData) =>
      movementTypesApi.crearTipoMovimiento(data),
    onSuccess: () => {
      // Invalidar todas las listas de tipos de movimiento
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para actualizar tipo de movimiento
// Supports partial data for PATCH optimization (only changed fields)
export function useActualizarMovementType() {
  const queryClient = useQueryClient();
  const queries = useMovementTypesQueries();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: ActualizarMovementTypeData;
    }) => movementTypesApi.actualizarTipoMovimiento(id, data),
    onSuccess: (updated) => {
      // Invalidar el tipo de movimiento específico y las listas
      queryClient.invalidateQueries({
        queryKey: queries.keys.detailBySequence(updated.TOrgSecuencia),
      });
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para eliminar tipo de movimiento
export function useEliminarMovementType() {
  const queryClient = useQueryClient();
  const queries = useMovementTypesQueries();

  return useMutation({
    mutationFn: (id: number) =>
      movementTypesApi.eliminarTipoMovimiento(id),
    onSuccess: () => {
      // Invalidar todas las listas
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({ queryKey: queries.keys.details() });
    },
  });
}

// Hook para obtener propósitos disponibles
export function usePropositosDisponibles(excludeTmovkarId?: number) {
  const queries = useMovementTypesQueries();

  return useQuery({
    queryKey: queries.keys.availablePurposes(excludeTmovkarId),
    queryFn: () =>
      movementTypesApi.obtenerPropositosDisponibles(excludeTmovkarId),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

// Hook to get next available class for a movement type
export function useNextAvailableClass(tipo: number | undefined) {
  const queries = useMovementTypesQueries();

  return useQuery({
    queryKey: queries.keys.nextAvailableClass(tipo!),
    queryFn: () => movementTypesApi.obtenerSiguienteClaseDisponible(tipo!),
    enabled: !!tipo && (tipo === 1 || tipo === 2),
    staleTime: 30 * 1000, // 30 seconds - short cache since it changes frequently
  });
}
