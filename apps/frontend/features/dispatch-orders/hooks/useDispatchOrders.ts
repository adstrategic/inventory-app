// features/dispatch-orders/hooks/useDispatchOrders.ts
import type { TipoPago } from "@/features/facturas/types/server-types";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  dispatchOrderApi,
  useDispatchOrderQueries,
} from "../services/dispatch-order-api";
import type {
  CreateDispatchOrderHeaderData,
  UpdateDispatchOrderData,
} from "../schemas/dispatch-order-schema";

// Hook to get list of dispatch orders
export function useDispatchOrders(params?: {
  page?: number;
  estado?: "DRAFT" | "EMITTED" | "DISPATCHED";
  clienteId?: number;
  vendedorId?: number;
  fechaDesde?: string;
  fechaHasta?: string;
  search?: string;
  enabled?: boolean;
}) {
  const queries = useDispatchOrderQueries();
  const { enabled = true, ...queryParams } = params || {};

  return useQuery({
    queryKey: queries.keys.list(queryParams),
    queryFn: () => dispatchOrderApi.obtenerDispatchOrders(queryParams),
    enabled,
  });
}

// Hook to get a specific dispatch order
export function useDispatchOrder(secuencia: number, enabled: boolean = true) {
  const queries = useDispatchOrderQueries();

  return useQuery({
    queryKey: queries.keys.detail(secuencia),
    queryFn: () => dispatchOrderApi.obtenerDispatchOrder(secuencia),
    enabled: enabled && !!secuencia,
    staleTime: 0, // 10 minutes
    refetchOnMount: true,
  });
}

// Hook to get next dispatch order number
export function useNextDispatchOrderNumber() {
  const queries = useDispatchOrderQueries();

  return useQuery({
    queryKey: queries.keys.siguienteNumero(),
    queryFn: () => dispatchOrderApi.obtenerSiguienteNumero(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook to update dispatch order
export function useUpdateDispatchOrder() {
  const queryClient = useQueryClient();
  const queries = useDispatchOrderQueries();

  return useMutation({
    mutationFn: ({
      sequence,
      data,
    }: {
      sequence: number;
      data: UpdateDispatchOrderData;
    }) => dispatchOrderApi.actualizarDispatchOrder(sequence, data),
    onSuccess: (updated, variables) => {
      // Invalidate the specific dispatch order and lists
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      // Invalidate all details - we don't have sequence here
      console.log("invalidating detail", variables.sequence);
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.sequence),
      });
    },
  });
}

// Hook to emit dispatch order
export function useEmitDispatchOrder() {
  const queryClient = useQueryClient();
  const queries = useDispatchOrderQueries();

  return useMutation({
    mutationFn: ({
      sequence,
      data,
      emails,
      sendEmail,
    }: {
      sequence: number;
      data: UpdateDispatchOrderData;
      emails?: string[];
      sendEmail?: boolean;
    }) =>
      dispatchOrderApi.emitirDispatchOrder(sequence, data, emails, sendEmail),
    onSuccess: (updated, variables) => {
      // Invalidate all lists and details
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.sequence),
      });
    },
  });
}

// Hook to delete dispatch order
export function useDeleteDispatchOrder() {
  const queryClient = useQueryClient();
  const queries = useDispatchOrderQueries();

  return useMutation({
    mutationFn: (id: number) => dispatchOrderApi.eliminarDispatchOrder(id),
    onSuccess: () => {
      // Invalidate all lists
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook to create dispatch order header only
export function useCreateDispatchOrderHeader() {
  const queryClient = useQueryClient();
  const queries = useDispatchOrderQueries();

  return useMutation({
    mutationFn: (data: CreateDispatchOrderHeaderData) =>
      dispatchOrderApi.crearDispatchOrderHeader(data),
    onSuccess: (dispatchOrder) => {
      // Invalidate lists and add the new order to cache
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.setQueryData(
        queries.keys.detail(dispatchOrder.DOGOrgSecuencia),
        dispatchOrder,
      );
    },
  });
}

// Hook to add item to dispatch order
export function useAddDispatchOrderItem() {
  const queryClient = useQueryClient();
  const queries = useDispatchOrderQueries();

  return useMutation({
    mutationFn: ({
      orderId,
      itemData,
    }: {
      orderId: number;
      itemData: {
        DOUInvcaruniId: number;
        DOUCantidad: number;
        DOUVrUnitario: number;
        DOUDescuento: number;
        DOUTieneImpuesto: boolean;
        DOULote: string | null;
        DOUNroDocumento: string | null;
        DOUModoSalida: "MANUAL" | "AUTOMATICO";
        DOUReservar?: boolean;
      };
    }) => dispatchOrderApi.agregarDispatchOrderItem(orderId, itemData),
    onSuccess: (items, variables) => {
      // Invalidate the dispatch order to refresh with new items
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.orderId),
      });
    },
  });
}

// Hook to update dispatch order item
export function useUpdateDispatchOrderItem() {
  const queryClient = useQueryClient();
  const queries = useDispatchOrderQueries();

  return useMutation({
    mutationFn: ({
      orderId,
      itemId,
      updateData,
    }: {
      orderId: number;
      itemId: number;
      updateData: {
        DOUCantidad?: number;
        DOUVrUnitario?: number;
        DOUDescuento?: number;
        DOUPallets?: number | null;
        DOUTieneImpuesto?: boolean;
        DOULote?: string | null;
        DOUNroDocumento?: string | null;
        DOUDetalle?: string;
        DOUReservar?: boolean;
      };
    }) =>
      dispatchOrderApi.actualizarDispatchOrderItem(orderId, itemId, updateData),
    onSuccess: (result, variables) => {
      // Invalidate the dispatch order to refresh with updated items
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.orderId),
      });
    },
  });
}

// Hook to delete dispatch order item
export function useDeleteDispatchOrderItem() {
  const queryClient = useQueryClient();
  const queries = useDispatchOrderQueries();

  return useMutation({
    mutationFn: ({ orderId, itemId }: { orderId: number; itemId: number }) =>
      dispatchOrderApi.eliminarDispatchOrderItem(orderId, itemId),
    onSuccess: (_, variables) => {
      // Invalidate the dispatch order to refresh without deleted item
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.orderId),
      });
    },
  });
}

// Hook to create invoice from dispatch order
export function useCreateFacturaFromDispatchOrder() {
  const queryClient = useQueryClient();
  const queries = useDispatchOrderQueries();

  return useMutation({
    mutationFn: ({
      dispatchOrderId,
      diasParaVencimiento,
      pago,
      emails,
      sendEmail,
    }: {
      dispatchOrderId: number;
      diasParaVencimiento: number;
      pago: TipoPago;
      emails?: string[];
      sendEmail?: boolean;
    }) =>
      dispatchOrderApi.crearFacturaDesdeDispatchOrder(
        dispatchOrderId,
        diasParaVencimiento,
        pago,
        emails,
        sendEmail,
      ),
    onSuccess: () => {
      // Invalidate dispatch order lists to reflect the change
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

// Hook to regenerate emitted dispatch PDF after item edits (EMITTED)
export function useRegenerateEmittedDispatchPdf() {
  const queryClient = useQueryClient();
  const queries = useDispatchOrderQueries();

  return useMutation({
    mutationFn: ({
      secuencia,
      emails,
      sendEmail,
    }: {
      secuencia: number;
      emails?: string[];
      /** False: re-emit without emailing the client (the warehouse still is). */
      sendEmail?: boolean;
    }) =>
      dispatchOrderApi.regenerarPdfEmitidoDispatchOrder(
        secuencia,
        emails,
        sendEmail,
      ),
    onSuccess: (_, { secuencia }) => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(secuencia),
      });
    },
  });
}

// Hook to annul dispatch order
export function useAnnulDispatchOrder() {
  const queryClient = useQueryClient();
  const queries = useDispatchOrderQueries();

  return useMutation({
    mutationFn: ({
      secuencia,
      razonAnulacion,
    }: {
      secuencia: number;
      razonAnulacion?: string;
    }) => dispatchOrderApi.anularDispatchOrder(secuencia, razonAnulacion),
    onSuccess: (_, variables) => {
      // Invalidate all lists and the specific detail
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.secuencia),
      });
    },
  });
}
