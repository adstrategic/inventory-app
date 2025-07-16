// hooks/useProveedores.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  proveedoresApi,
  useProveedoresQueries,
  type CrearProveedorData,
  type ActualizarProveedorData,
} from "@/lib/api/proveedores";

// Hook para obtener lista de proveedores
export function useProveedores(params?: {
  page?: number;
  limit?: number;
  search?: string;
}) {
  const queries = useProveedoresQueries();

  return useQuery({
    queryKey: queries.keys.list(params || {}),
    queryFn: () => proveedoresApi.obtenerProveedores(params),
  });
}

// Hook para obtener un proveedor específico
export function useProveedor(id: string) {
  const queries = useProveedoresQueries();

  return useQuery({
    queryKey: queries.keys.detail(id),
    queryFn: () => proveedoresApi.obtenerProveedor(id),
    enabled: !!id,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear proveedor
export function useCrearProveedor() {
  const queryClient = useQueryClient();
  const queries = useProveedoresQueries();

  return useMutation({
    mutationFn: (data: CrearProveedorData) =>
      proveedoresApi.crearProveedor(data),
    onSuccess: () => {
      // Invalidar todas las listas de proveedores
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para actualizar proveedor
export function useActualizarProveedor() {
  const queryClient = useQueryClient();
  const queries = useProveedoresQueries();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ActualizarProveedorData }) =>
      proveedoresApi.actualizarProveedor(id, data),
    onSuccess: (_, { id }) => {
      // Invalidar el proveedor específico y las listas
      queryClient.invalidateQueries({ queryKey: queries.keys.detail(id) });
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para eliminar proveedor
export function useEliminarProveedor() {
  const queryClient = useQueryClient();
  const queries = useProveedoresQueries();

  return useMutation({
    mutationFn: (id: string) => proveedoresApi.eliminarProveedor(id),
    onSuccess: () => {
      // Invalidar todas las listas
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para buscar ciudades
export function useBuscarCiudades(query: string) {
  const queries = useProveedoresQueries();

  return useQuery({
    queryKey: queries.keys.ciudades(query),
    queryFn: () => proveedoresApi.buscarCiudades(query),
    enabled: query.length >= 2,
    staleTime: 30 * 60 * 1000, // 30 minutos
  });
}
