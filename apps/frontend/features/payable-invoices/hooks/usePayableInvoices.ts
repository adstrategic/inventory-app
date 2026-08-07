// features/payable-invoices/hooks/usePayableInvoices.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  payableInvoiceApi,
  usePayableInvoiceQueries,
  type ListPayableInvoicesParams,
  type RegisterFromPackageListsData,
  type RegisterPayableInvoiceData,
} from "../services/payable-invoice-api";

// Hook to get the paginated list of payable invoices
export function usePayableInvoices(
  params?: ListPayableInvoicesParams & { enabled?: boolean },
) {
  const queries = usePayableInvoiceQueries();
  const { enabled = true, ...queryParams } = params || {};

  return useQuery({
    queryKey: queries.keys.list(queryParams),
    queryFn: () => payableInvoiceApi.list(queryParams),
    enabled,
  });
}

// Hook to get a specific payable invoice
export function usePayableInvoice(secuencia: number, enabled = true) {
  const queries = usePayableInvoiceQueries();

  return useQuery({
    queryKey: queries.keys.detail(secuencia),
    queryFn: () => payableInvoiceApi.getBySecuencia(secuencia),
    enabled: enabled && Number.isFinite(secuencia),
  });
}

// Hook to get the payable invoices covering a purchase order
export function usePayableInvoicesByPurchaseOrder(
  purchaseOrderSecuencia: number,
  enabled = true,
) {
  const queries = usePayableInvoiceQueries();

  return useQuery({
    queryKey: queries.keys.byPurchaseOrder(purchaseOrderSecuencia),
    queryFn: () => payableInvoiceApi.getByPurchaseOrder(purchaseOrderSecuencia),
    enabled: enabled && Number.isFinite(purchaseOrderSecuencia),
  });
}

// Hook to get MAIN purchase orders eligible for invoicing
export function useEligiblePurchaseOrders(search?: string, enabled = true) {
  const queries = usePayableInvoiceQueries();

  return useQuery({
    queryKey: queries.keys.eligiblePurchaseOrders(search),
    queryFn: () => payableInvoiceApi.eligiblePurchaseOrders(search),
    enabled,
  });
}

/**
 * Registering an invoice re-costs the covered package lists, which changes the
 * source purchase orders too — both caches are invalidated.
 */
function useInvalidateAfterRegister() {
  const queryClient = useQueryClient();
  const queries = usePayableInvoiceQueries();

  return () => {
    queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    queryClient.invalidateQueries({
      queryKey: queries.keys.all,
      predicate: (query) => query.queryKey[1] === "eligible-purchase-orders",
    });
    queryClient.invalidateQueries({ queryKey: ["purchaseOrders"] });
    queryClient.invalidateQueries({ queryKey: ["packageLists"] });
  };
}

// Hook to register a payable invoice from package lists (MAIN purchase orders)
export function useRegisterPayableInvoiceFromPackageLists() {
  const invalidate = useInvalidateAfterRegister();

  return useMutation({
    mutationFn: (data: RegisterFromPackageListsData) =>
      payableInvoiceApi.registerFromPackageLists(data),
    onSuccess: invalidate,
  });
}

// Hook to register a payable invoice for a SECONDARY purchase order
export function useRegisterPayableInvoice() {
  const invalidate = useInvalidateAfterRegister();

  return useMutation({
    mutationFn: ({
      purchaseOrderSecuencia,
      data,
    }: {
      purchaseOrderSecuencia: number;
      data: RegisterPayableInvoiceData;
    }) => payableInvoiceApi.register(purchaseOrderSecuencia, data),
    onSuccess: invalidate,
  });
}
