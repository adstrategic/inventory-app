import { useMutation, useQueryClient } from "@tanstack/react-query";
import { usePurchaseOrderQueries } from "@/features/purchase-orders/services/purchase-order-api";
import {
  packageListApi,
  type RegisterPackageListData,
} from "../services/package-list-api";

/**
 * Registers a package list (reception) against an issued MAIN purchase order.
 * Receiving goods changes the PO detail (arrived/remaining) and the list's
 * invoice/status cells, so both purchase-order caches are invalidated.
 */
export function useRegisterPackageList() {
  const queryClient = useQueryClient();
  const queries = usePurchaseOrderQueries();
  return useMutation({
    mutationFn: ({
      secuencia,
      data,
    }: {
      secuencia: number;
      data: RegisterPackageListData;
    }) => packageListApi.register(secuencia, data),
    onSuccess: (_packageList, variables) => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(variables.secuencia),
      });
    },
  });
}
