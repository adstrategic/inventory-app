// features/facturas/hooks/useFacturas.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  facturaApi,
  useSaldosFacturaQueries,
} from "../services/saldos-factura-api";
import type {
  CreateSaldosFacturaHeaderData,
  UpdateSaldosFacturaData,
} from "../schemas/saldos-factura-schema";
import { EstadoFactura } from "../types/server-types";
import { useFacturaQueries } from "@/features/facturas/services/factura-api";

// Hook to get list of facturas
export function useSaldosFacturas(params?: {
  page?: number;
  estado?: EstadoFactura;
  clienteId?: number;
  vendedorId?: number;
  fechaDesde?: string;
  fechaHasta?: string;
  search?: string;
  enabled?: boolean;
}) {
  const queries = useSaldosFacturaQueries();
  const { enabled = true, ...queryParams } = params || {};

  return useQuery({
    queryKey: queries.keys.list(queryParams),
    queryFn: () => facturaApi.obtenerFacturas(queryParams),
    enabled,
  });
}

// Hook to get a specific factura
export function useSaldosFactura(secuencia: number, enabled: boolean = true) {
  const queries = useSaldosFacturaQueries();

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
  const queries = useSaldosFacturaQueries();

  return useQuery({
    queryKey: queries.keys.siguienteNumero(),
    queryFn: () => facturaApi.obtenerSiguienteNumero(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook to update factura
export function useUpdateSaldosFactura() {
  const queryClient = useQueryClient();
  const queries = useSaldosFacturaQueries();
  const facturasQueries = useFacturaQueries();

  return useMutation({
    mutationFn: ({
      sequence,
      data,
    }: {
      sequence: number;
      data: UpdateSaldosFacturaData;
    }) => facturaApi.actualizarFactura(sequence, data),
    onSuccess: (updated, variables) => {
      // Invalidate the specific factura and lists
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.sequence),
      });
      queryClient.invalidateQueries({ queryKey: facturasQueries.keys.lists() });
    },
  });
}

// Hook to delete factura
export function useDeleteSaldosFactura() {
  const queryClient = useQueryClient();
  const queries = useSaldosFacturaQueries();

  return useMutation({
    mutationFn: (id: number) => facturaApi.eliminarFactura(id),
    onSuccess: () => {
      // Invalidate all lists
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook to create factura header only
export function useCreateSaldosFacturaHeader() {
  const queryClient = useQueryClient();
  const queries = useSaldosFacturaQueries();
  const facturasQueries = useFacturaQueries();

  return useMutation({
    mutationFn: (data: CreateSaldosFacturaHeaderData) =>
      facturaApi.crearFacturaHeader(data),
    onSuccess: (factura) => {
      // Invalidate lists and add the new factura to cache
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({ queryKey: facturasQueries.keys.lists() });
      queryClient.setQueryData(
        queries.keys.detail(factura.FGOrgSecuencia),
        factura,
      );
    },
  });
}

// Hook to add item to factura
export function useAddSaldosFacturaItem() {
  const queryClient = useQueryClient();
  const queries = useSaldosFacturaQueries();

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
export function useUpdateSaldosFacturaItem() {
  const queryClient = useQueryClient();
  const queries = useSaldosFacturaQueries();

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
export function useDeleteSaldosFacturaItem() {
  const queryClient = useQueryClient();
  const queries = useSaldosFacturaQueries();
  const facturasQueries = useFacturaQueries();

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
      queryClient.invalidateQueries({
        queryKey: facturasQueries.keys.lists(),
      });
    },
  });
}
