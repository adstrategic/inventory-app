import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  movementsApi,
  useMovementsQueries,
} from "../services/movements.services";
import type { FiltrosMovimientos } from "../types/server-types";
import type { MovementFormData } from "../schemas/movement-form-schema";

// Hook para obtener lista de movimientos
export function useMovements(params?: FiltrosMovimientos) {
  const queries = useMovementsQueries();

  return useQuery({
    queryKey: queries.keys.list(params || {}),
    queryFn: () => movementsApi.obtenerMovimientos(params),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

// Hook para obtener un movimiento específico
export function useMovement(secuencial: number) {
  const queries = useMovementsQueries();

  return useQuery({
    queryKey: queries.keys.detailBySequence(secuencial),
    queryFn: () => movementsApi.obtenerMovimiento(secuencial),
    enabled: !!secuencial,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear movimiento
export function useCrearMovimiento() {
  const queryClient = useQueryClient();
  const queries = useMovementsQueries();

  return useMutation({
    mutationFn: (data: MovementFormData) => movementsApi.crearMovimiento(data),
    onSuccess: () => {
      // Invalidar todas las listas de movimientos
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para obtener tipos de movimiento
export function useTiposMovimiento() {
  const queries = useMovementsQueries();

  return useQuery({
    queryKey: queries.keys.tiposMovimiento(),
    queryFn: () => movementsApi.obtenerTiposMovimiento(),
    staleTime: 30 * 60 * 1000, // 30 minutos
  });
}

// Hook para obtener productos
export function useProductos(search?: string) {
  const queries = useMovementsQueries();

  return useQuery({
    queryKey: queries.keys.productos(search),
    queryFn: () => movementsApi.obtenerProductos(search),
    enabled: !search || search.length >= 2,
    staleTime: 15 * 60 * 1000, // 15 minutos
  });
}

// Hook para obtener almacenes
export function useAlmacenes() {
  const queries = useMovementsQueries();

  return useQuery({
    queryKey: queries.keys.almacenes(),
    queryFn: () => movementsApi.obtenerAlmacenes(),
    staleTime: 30 * 60 * 1000, // 30 minutos
  });
}

// Hook para buscar ciudades
export function useBuscarCiudades(query: string) {
  const queries = useMovementsQueries();

  return useQuery({
    queryKey: queries.keys.ciudades(query),
    queryFn: () => movementsApi.buscarCiudades(query),
    enabled: query.length >= 2,
    staleTime: 30 * 60 * 1000, // 30 minutos
  });
}

// Hook para obtener último lote disponible
export function useUltimoLote({
  productoId,
  almacenId,
  nroDocumento,
  enabled = true,
}: {
  productoId?: number;
  almacenId?: number;
  nroDocumento?: string;
  enabled?: boolean;
}) {
  return useQuery({
    queryKey: ["ultimoLote", productoId, almacenId, nroDocumento],
    queryFn: () =>
      movementsApi.obtenerUltimoLote({
        invcaruniId: productoId!,
        almacenId: almacenId!,
        nroDocumento,
      }),
    enabled: enabled && !!productoId && !!almacenId,
    staleTime: 30 * 1000, // 30 segundos
  });
}
