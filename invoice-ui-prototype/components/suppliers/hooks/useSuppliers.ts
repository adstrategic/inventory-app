// hooks/useProveedores.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  proveedoresApi,
  ProveedoresResponse,
  useProveedoresQueries,
} from "@/lib/api/proveedores";
import {
  UpdateSupplierData,
  CreateSupplierData,
} from "../forms/supplier-form-schema";

// Hook para obtener lista de proveedores
export function useProveedores(params?: {
  page?: number;
  search?: string;
  enabled?: boolean;
  initialData?: ProveedoresResponse;
}) {
  const queries = useProveedoresQueries();

  return useQuery({
    queryKey: queries.keys.list(params || {}),
    queryFn: () => proveedoresApi.obtenerProveedores(params),
  });
}

// Hook para obtener un proveedor específico
export function useProveedor(sequence: number, enabled: boolean = true) {
  const queries = useProveedoresQueries();

  return useQuery({
    queryKey: queries.keys.detailBySequence(sequence),
    queryFn: () => proveedoresApi.obtenerProveedor(sequence),
    enabled: enabled && !!sequence,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear proveedor
export function useCrearProveedor() {
  const queryClient = useQueryClient();
  const queries = useProveedoresQueries();

  return useMutation({
    mutationFn: (data: CreateSupplierData) =>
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
    mutationFn: ({ id, data }: { id: number; data: UpdateSupplierData }) =>
      proveedoresApi.actualizarProveedor(id, data),
    onSuccess: (updated) => {
      // Invalidar el proveedor específico y las listas
      queryClient.invalidateQueries({
        queryKey: queries.keys.detailBySequence(updated.MPOrgSecuencia),
      });
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para eliminar proveedor
export function useEliminarProveedor() {
  const queryClient = useQueryClient();
  const queries = useProveedoresQueries();

  return useMutation({
    mutationFn: ({ id, sequence }: { id: number; sequence: number }) =>
      proveedoresApi.eliminarProveedor(id),
    onSuccess: (_, variables) => {
      // Invalidar todas las listas
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detailBySequence(variables.sequence),
      });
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
