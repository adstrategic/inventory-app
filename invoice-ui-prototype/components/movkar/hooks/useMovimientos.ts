// hooks/useMovimientos.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  movimientosApi,
  useMovimientosQueries,
  type CrearMovimientoData,
  type FiltrosMovimientos,
} from "@/lib/api/movimientos";

// Hook para obtener lista de movimientos
export function useMovimientos(params?: FiltrosMovimientos) {
  const queries = useMovimientosQueries();

  return useQuery({
    queryKey: queries.keys.list(params || {}),
    queryFn: () => movimientosApi.obtenerMovimientos(params),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

// Hook para obtener un movimiento específico
export function useMovimiento(secuencial: number) {
  const queries = useMovimientosQueries();

  return useQuery({
    queryKey: queries.keys.detailBySequence(secuencial),
    queryFn: () => movimientosApi.obtenerMovimiento(secuencial),
    enabled: !!secuencial,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear movimiento
export function useCrearMovimiento() {
  const queryClient = useQueryClient();
  const queries = useMovimientosQueries();

  return useMutation({
    mutationFn: (data: CrearMovimientoData) =>
      movimientosApi.crearMovimiento(data),
    onSuccess: () => {
      // Invalidar todas las listas de movimientos
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para obtener tipos de movimiento
export function useTiposMovimiento() {
  const queries = useMovimientosQueries();

  return useQuery({
    queryKey: queries.keys.tiposMovimiento(),
    queryFn: () => movimientosApi.obtenerTiposMovimiento(),
    staleTime: 30 * 60 * 1000, // 30 minutos
  });
}

// Hook para obtener productos
export function useProductos(search?: string) {
  const queries = useMovimientosQueries();

  return useQuery({
    queryKey: queries.keys.productos(search),
    queryFn: () => movimientosApi.obtenerProductos(search),
    enabled: !search || search.length >= 2,
    staleTime: 15 * 60 * 1000, // 15 minutos
  });
}

// Hook para obtener almacenes
export function useAlmacenes() {
  const queries = useMovimientosQueries();

  return useQuery({
    queryKey: queries.keys.almacenes(),
    queryFn: () => movimientosApi.obtenerAlmacenes(),
    staleTime: 30 * 60 * 1000, // 30 minutos
  });
}

// Hook para obtener proveedores
export function useProveedores(search?: string) {
  const queries = useMovimientosQueries();

  return useQuery({
    queryKey: queries.keys.proveedores(search),
    queryFn: () => movimientosApi.obtenerProveedores(search),
    enabled: !search || search.length >= 2,
    staleTime: 15 * 60 * 1000, // 15 minutos
  });
}

// Hook para obtener clientes
export function useClientes(search?: string) {
  const queries = useMovimientosQueries();

  return useQuery({
    queryKey: queries.keys.clientes(search),
    queryFn: () => movimientosApi.obtenerClientes(search),
    enabled: !search || search.length >= 2,
    staleTime: 15 * 60 * 1000, // 15 minutos
  });
}

// Hook para buscar ciudades
export function useBuscarCiudades(query: string) {
  const queries = useMovimientosQueries();

  return useQuery({
    queryKey: queries.keys.ciudades(query),
    queryFn: () => movimientosApi.buscarCiudades(query),
    enabled: query.length >= 2,
    staleTime: 30 * 60 * 1000, // 30 minutos
  });
}
