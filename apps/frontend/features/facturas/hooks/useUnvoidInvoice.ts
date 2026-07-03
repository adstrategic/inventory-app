"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { facturaApi, useFacturaQueries } from "../services/factura-api";

export function useUnvoidInvoice() {
  const queryClient = useQueryClient();
  const queries = useFacturaQueries();

  return useMutation({
    mutationFn: ({
      id,
      razonUnvoid,
    }: {
      id: number;
      razonUnvoid?: string;
    }) => facturaApi.unvoidFactura(id, razonUnvoid),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.all });
      queryClient.invalidateQueries({ queryKey: ["saldos-facturas"] });
    },
  });
}
