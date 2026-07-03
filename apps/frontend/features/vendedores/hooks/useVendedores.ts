// React Query
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";

// Services
import {
  vendedoresApi,
  useVendedoresQueries,
} from "../services/vendedores.services";

// Types
import type { VendedoresResponse } from "../types/server-types";
import {
  CreateVendedorData,
  UpdateVendedorData,
} from "../schemas/vendedor-form-schema";

// Hook para obtener lista de vendedores
export function useVendedores(params?: {
  page?: number;
  search?: string;
  sortBy?: "VNombre" | "VNitCedula" | "VTelefono" | "VCorreo";
  sortOrder?: "asc" | "desc";
  enabled?: boolean;
  initialData?: VendedoresResponse;
}) {
  const queries = useVendedoresQueries();
  const { enabled = true, initialData, ...queryParams } = params || {};

  return useQuery({
    queryKey: queries.keys.list(queryParams),
    queryFn: () => vendedoresApi.obtenerVendedores(queryParams),
    enabled,
    initialData,
    placeholderData: keepPreviousData,
  });
}

// Hook para obtener un vendedor específico
export function useVendedor(sequence: number, enabled: boolean = true) {
  const queries = useVendedoresQueries();

  return useQuery({
    queryKey: queries.keys.detailBySequence(sequence),
    queryFn: () => vendedoresApi.obtenerVendedor(sequence),
    enabled: enabled && !!sequence,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear vendedor
export function useCrearVendedor() {
  const queryClient = useQueryClient();
  const queries = useVendedoresQueries();

  return useMutation({
    mutationFn: (data: CreateVendedorData) => vendedoresApi.crearVendedor(data),
    onSuccess: () => {
      // Invalidar todas las listas de vendedores
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para actualizar vendedor
// Supports partial data for PATCH optimization (only changed fields)
export function useActualizarVendedor() {
  const queryClient = useQueryClient();
  const queries = useVendedoresQueries();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateVendedorData }) =>
      vendedoresApi.actualizarVendedor(id, data),
    onSuccess: (updated) => {
      // Invalidar el vendedor específico y las listas
      queryClient.invalidateQueries({
        queryKey: queries.keys.detailBySequence(updated.VOrgSecuencia),
      });
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para eliminar vendedor
export function useEliminarVendedor() {
  const queryClient = useQueryClient();
  const queries = useVendedoresQueries();

  return useMutation({
    mutationFn: (id: number) => vendedoresApi.eliminarVendedor(id),
    onSuccess: () => {
      // Invalidar todas las listas
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}
