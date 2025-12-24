// features/facturas/hooks/useFacturas.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { facturaApi, useFacturaQueries } from "../services/factura-api";
import type {
  CreateFacturaData,
  UpdateFacturaData,
} from "../schemas/factura-schema";
import { EstadoFactura } from "../types/server-types";

// Hook to get list of facturas
export function useFacturas(params?: {
  page?: number;
  estado?: EstadoFactura;
  clienteId?: number;
  vendedorId?: number;
  fechaDesde?: string;
  fechaHasta?: string;
  search?: string;
  enabled?: boolean;
}) {
  const queries = useFacturaQueries();
  const { enabled = true, ...queryParams } = params || {};

  return useQuery({
    queryKey: queries.keys.list(queryParams),
    queryFn: () => facturaApi.obtenerFacturas(queryParams),
    enabled,
  });
}

// Hook to get a specific factura
export function useFactura(secuencia: number, enabled: boolean = true) {
  const queries = useFacturaQueries();

  return useQuery({
    queryKey: queries.keys.detail(secuencia),
    queryFn: () => facturaApi.obtenerFactura(secuencia),
    enabled: enabled && !!secuencia,
    staleTime: 0,
    refetchOnMount: true,
  });
}

// Hook to get next factura number
export function useNextFacturaNumber() {
  const queries = useFacturaQueries();

  return useQuery({
    queryKey: queries.keys.siguienteNumero(),
    queryFn: () => facturaApi.obtenerSiguienteNumero(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook to create factura
export function useCreateFactura() {
  const queryClient = useQueryClient();
  const queries = useFacturaQueries();

  return useMutation({
    mutationFn: (data: CreateFacturaData) => facturaApi.crearFactura(data),
    onSuccess: () => {
      // Invalidate all factura lists
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.siguienteNumero(),
      });
    },
  });
}

// Hook to update factura
export function useUpdateFactura() {
  const queryClient = useQueryClient();
  const queries = useFacturaQueries();

  return useMutation({
    mutationFn: ({
      sequence,
      data,
    }: {
      sequence: number;
      data: UpdateFacturaData;
    }) => facturaApi.actualizarFactura(sequence, data),
    onSuccess: (updated, variables) => {
      // Invalidate the specific factura and lists
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.sequence),
      });
    },
  });
}

// Hook to emit factura
export function useEmitFactura() {
  const queryClient = useQueryClient();
  const queries = useFacturaQueries();

  return useMutation({
    mutationFn: ({
      sequence,
      data,
    }: {
      sequence: number;
      data: UpdateFacturaData;
    }) => facturaApi.emitirFactura(sequence, data),
    onSuccess: (updated, variables) => {
      // Invalidate all lists and details
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.sequence),
      });
    },
  });
}

// Hook to delete factura
export function useDeleteFactura() {
  const queryClient = useQueryClient();
  const queries = useFacturaQueries();

  return useMutation({
    mutationFn: (id: number) => facturaApi.eliminarFactura(id),
    onSuccess: () => {
      // Invalidate all lists
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook to create factura header only
export function useCreateFacturaHeader() {
  const queryClient = useQueryClient();
  const queries = useFacturaQueries();

  return useMutation({
    mutationFn: (data: Omit<CreateFacturaData, "facturau">) =>
      facturaApi.crearFacturaHeader(data),
    onSuccess: (factura) => {
      // Invalidate lists and add the new factura to cache
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.setQueryData(
        queries.keys.detail(factura.FGOrgSecuencia),
        factura
      );
    },
  });
}

// Hook to add item to factura
export function useAddFacturaItem() {
  const queryClient = useQueryClient();
  const queries = useFacturaQueries();

  return useMutation({
    mutationFn: ({
      facturaId,
      itemData,
    }: {
      facturaId: number;
      itemData: {
        FUInvcaruniId: number;
        FUVrUnitario: number;
      };
    }) => facturaApi.agregarFacturaItem(facturaId, itemData),
    onSuccess: (items, variables) => {
      // Invalidate the specific factura to refetch with new items
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.facturaId),
      });
    },
  });
}

// Hook to update factura item
export function useUpdateFacturaItem() {
  const queryClient = useQueryClient();
  const queries = useFacturaQueries();

  return useMutation({
    mutationFn: ({
      facturaId,
      itemId,
      updateData,
    }: {
      facturaId: number;
      itemId: number;
      updateData: {
        FUVrUnitario?: number;
      };
    }) => facturaApi.actualizarFacturaItem(facturaId, itemId, updateData),
    onSuccess: (items, variables) => {
      // Invalidate the specific factura
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.facturaId),
      });
    },
  });
}

// Hook to delete factura item
export function useDeleteFacturaItem() {
  const queryClient = useQueryClient();
  const queries = useFacturaQueries();

  return useMutation({
    mutationFn: ({
      facturaId,
      itemId,
    }: {
      facturaId: number;
      itemId: number;
    }) => facturaApi.eliminarFacturaItem(facturaId, itemId),
    onSuccess: (_, variables) => {
      // Invalidate the specific factura
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.facturaId),
      });
    },
  });
}





