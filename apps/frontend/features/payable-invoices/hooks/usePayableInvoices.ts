import { useQuery } from "@tanstack/react-query";
import { payableInvoiceApi } from "../services/payable-invoice-api";

export function usePayableInvoices(params?: {
  page?: number;
  search?: string;
  estado?: "ACTIVE" | "PAID" | "VOIDED";
  enabled?: boolean;
}) {
  const { enabled = true, ...queryParams } = params || {};
  return useQuery({
    queryKey: ["payableInvoices", "list", queryParams],
    queryFn: () => payableInvoiceApi.list(queryParams),
    enabled,
  });
}

export function usePayableInvoice(secuencia: number, enabled = true) {
  return useQuery({
    queryKey: ["payableInvoices", "detail", secuencia],
    queryFn: () => payableInvoiceApi.getBySecuencia(secuencia),
    enabled: enabled && Number.isFinite(secuencia),
  });
}

export function useEligiblePurchaseOrders(search?: string, enabled = true) {
  return useQuery({
    queryKey: ["payableInvoices", "eligible-purchase-orders", search ?? ""],
    queryFn: () => payableInvoiceApi.eligiblePurchaseOrders(search),
    enabled,
  });
}
