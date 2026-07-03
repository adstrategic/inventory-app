// hooks/useClientes.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { keepPreviousData } from "@tanstack/react-query";
import { clientesApi, useClientesQueries } from "../services/clients.services";
import { ClientesResponse } from "../types/server-types";
import { ClientFormData } from "../schemas/client-form-schema";
import { ActualizarClienteData } from "../schemas/client-form-schema";

// Hook para obtener lista de clientes
export function useClientes(params?: {
  page?: number;
  search?: string;
  sortBy?:
    | "CFechaIngreso"
    | "CRazonSocial"
    | "CNombreCliente"
    | "CNitCedula"
    | "city"
    | "CTelefono1"
    | "CCorreo1";
  sortOrder?: "asc" | "desc";
  enabled?: boolean;
  initialData?: ClientesResponse;
}) {
  const queries = useClientesQueries();
  const { enabled = true, initialData, ...queryParams } = params || {};

  return useQuery({
    queryKey: queries.keys.list(queryParams),
    queryFn: () => clientesApi.obtenerClientes(queryParams),
    enabled,
    initialData, // Solo se usa si se proporciona
    placeholderData: keepPreviousData,
  });
}

// Hook para obtener un cliente específico
export function useCliente(sequence: number, enabled: boolean = true) {
  const queries = useClientesQueries();

  return useQuery({
    queryKey: queries.keys.detailBySequence(sequence),
    queryFn: () => clientesApi.obtenerCliente(sequence),
    enabled: enabled && !!sequence,
    staleTime: 10 * 60 * 1000, // 10 minutos
  });
}

// Hook para crear cliente
export function useCrearCliente() {
  const queryClient = useQueryClient();
  const queries = useClientesQueries();

  return useMutation({
    mutationFn: (data: ClientFormData) => clientesApi.crearCliente(data),
    onSuccess: () => {
      // Invalidar todas las listas de clientes
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para actualizar cliente
// Supports partial data for PATCH optimization (only changed fields)
export function useActualizarCliente() {
  const queryClient = useQueryClient();
  const queries = useClientesQueries();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ActualizarClienteData }) =>
      clientesApi.actualizarCliente(id, data),
    onSuccess: (updated) => {
      // Invalidar el cliente específico y las listas
      queryClient.invalidateQueries({
        queryKey: queries.keys.detailBySequence(updated.COrgSecuencia),
      });
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook para eliminar cliente
export function useEliminarCliente() {
  const queryClient = useQueryClient();
  const queries = useClientesQueries();

  return useMutation({
    mutationFn: ({ id, sequence }: { id: number; sequence: number }) =>
      clientesApi.eliminarCliente(id),
    onSuccess: (_, variables) => {
      // Invalidar todas las listas
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });

      // Invalidar el detalle específico si se conoce el sequence
      queryClient.invalidateQueries({
        queryKey: queries.keys.detailBySequence(variables.sequence),
      });
    },
  });
}
