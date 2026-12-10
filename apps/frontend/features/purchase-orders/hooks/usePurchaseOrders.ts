import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  purchaseOrderApi,
  usePurchaseOrderQueries,
  type CreatePurchaseOrderHeaderData,
  type PurchaseOrderItemData,
} from "../services/purchase-order-api";
import type { EstadoPurchaseOrder } from "../types/server-types";

// ----- Queries -----

export function usePurchaseOrders(params?: {
  page?: number;
  search?: string;
  estado?: EstadoPurchaseOrder;
  estadoExcluido?: EstadoPurchaseOrder;
  tipo?: "MAIN" | "SECONDARY";
  proveedorId?: number;
  enabled?: boolean;
}) {
  const queries = usePurchaseOrderQueries();
  const { enabled = true, ...queryParams } = params || {};
  return useQuery({
    queryKey: queries.keys.list(queryParams),
    queryFn: () => purchaseOrderApi.list(queryParams),
    enabled,
  });
}

export function usePurchaseOrder(secuencia: number, enabled = true) {
  const queries = usePurchaseOrderQueries();
  return useQuery({
    queryKey: queries.keys.detail(secuencia),
    queryFn: () => purchaseOrderApi.getBySecuencia(secuencia),
    enabled: enabled && Number.isFinite(secuencia),
  });
}

// ----- Header mutations -----

export function useCreatePurchaseOrderHeader() {
  const queryClient = useQueryClient();
  const queries = usePurchaseOrderQueries();
  return useMutation({
    mutationFn: (data: CreatePurchaseOrderHeaderData) =>
      purchaseOrderApi.createHeader(data),
    onSuccess: (purchaseOrder) => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.setQueryData(
        queries.keys.detail(purchaseOrder.POGOrgSecuencia),
        purchaseOrder,
      );
    },
  });
}

export function useUpdatePurchaseOrderHeader() {
  const queryClient = useQueryClient();
  const queries = usePurchaseOrderQueries();
  return useMutation({
    mutationFn: ({
      secuencia,
      data,
    }: {
      secuencia: number;
      data: Partial<CreatePurchaseOrderHeaderData>;
    }) => purchaseOrderApi.updateHeader(secuencia, data),
    onSuccess: (_result, variables) => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.secuencia),
      });
    },
  });
}

export function useDeletePurchaseOrder() {
  const queryClient = useQueryClient();
  const queries = usePurchaseOrderQueries();
  return useMutation({
    mutationFn: (secuencia: number) => purchaseOrderApi.remove(secuencia),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    },
  });
}

export function useIssuePurchaseOrder() {
  const queryClient = useQueryClient();
  const queries = usePurchaseOrderQueries();
  return useMutation({
    mutationFn: ({
      secuencia,
      emails,
      sendEmail,
    }: {
      secuencia: number;
      emails?: string[];
      sendEmail?: boolean;
    }) =>
      purchaseOrderApi.issue(secuencia, emails, sendEmail),
    onSuccess: (_result, { secuencia }) => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(secuencia),
      });
    },
  });
}

export function useReissuePurchaseOrder() {
  const queryClient = useQueryClient();
  const queries = usePurchaseOrderQueries();
  return useMutation({
    mutationFn: ({
      secuencia,
      emails,
      sendEmail,
    }: {
      secuencia: number;
      emails?: string[];
      sendEmail?: boolean;
    }) =>
      purchaseOrderApi.reissue(secuencia, emails, sendEmail),
    onSuccess: (_result, { secuencia }) => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(secuencia),
      });
    },
  });
}

export function useVoidPurchaseOrder() {
  const queryClient = useQueryClient();
  const queries = usePurchaseOrderQueries();
  return useMutation({
    mutationFn: ({
      secuencia,
      data,
    }: {
      secuencia: number;
      data: Parameters<typeof purchaseOrderApi.void>[1];
    }) => purchaseOrderApi.void(secuencia, data),
    // Everything: lists, details (a parent shows its secondaries) and the
    // main-order selector.
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.all });
    },
  });
}

// ----- Item mutations -----
// Items live on the detail payload, and the list's Invoice/status cells depend
// on receptions, so both caches are invalidated.

export function useAddPurchaseOrderItem() {
  const queryClient = useQueryClient();
  const queries = usePurchaseOrderQueries();
  return useMutation({
    mutationFn: ({
      secuencia,
      data,
    }: {
      secuencia: number;
      data: PurchaseOrderItemData;
    }) => purchaseOrderApi.addItem(secuencia, data),
    onSuccess: (_items, variables) => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.secuencia),
      });
    },
  });
}

export function useUpdatePurchaseOrderItem() {
  const queryClient = useQueryClient();
  const queries = usePurchaseOrderQueries();
  return useMutation({
    mutationFn: ({
      secuencia,
      itemId,
      data,
    }: {
      secuencia: number;
      itemId: number;
      data: PurchaseOrderItemData;
    }) => purchaseOrderApi.updateItem(secuencia, itemId, data),
    onSuccess: (_items, variables) => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.secuencia),
      });
    },
  });
}

export function useRemovePurchaseOrderItem() {
  const queryClient = useQueryClient();
  const queries = usePurchaseOrderQueries();
  return useMutation({
    mutationFn: ({
      secuencia,
      itemId,
    }: {
      secuencia: number;
      itemId: number;
    }) => purchaseOrderApi.removeItem(secuencia, itemId),
    onSuccess: (_items, variables) => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.secuencia),
      });
    },
  });
}
