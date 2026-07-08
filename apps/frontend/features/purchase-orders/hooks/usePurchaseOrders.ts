import { useQuery } from "@tanstack/react-query";
import { purchaseOrderApi } from "../services/purchase-order-api";

export function usePurchaseOrders(params?: {
  page?: number;
  search?: string;
  estado?: "DRAFT" | "ISSUED";
  tipo?: "MAIN" | "SECONDARY";
  enabled?: boolean;
}) {
  const { enabled = true, ...queryParams } = params || {};
  return useQuery({
    queryKey: ["purchaseOrders", "list", queryParams],
    queryFn: () => purchaseOrderApi.list(queryParams),
    enabled,
  });
}

export function usePurchaseOrder(secuencia: number, enabled = true) {
  return useQuery({
    queryKey: ["purchaseOrders", "detail", secuencia],
    queryFn: () => purchaseOrderApi.getBySecuencia(secuencia),
    enabled: enabled && Number.isFinite(secuencia),
  });
}
