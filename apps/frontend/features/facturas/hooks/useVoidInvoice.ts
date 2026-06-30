"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { facturaApi, useFacturaQueries } from "../services/factura-api";

export function useVoidInvoice() {
  const queryClient = useQueryClient();
  const queries = useFacturaQueries();

  return useMutation({
    mutationFn: ({
      id,
      razonVoid,
    }: {
      id: number;
      razonVoid?: string;
    }) => facturaApi.voidFactura(id, razonVoid),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queries.keys.all });
      queryClient.invalidateQueries({ queryKey: ["saldos-facturas"] });
    },
  });
}
