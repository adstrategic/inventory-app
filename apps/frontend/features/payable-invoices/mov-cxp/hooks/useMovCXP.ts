import { useMutation, useQueryClient } from "@tanstack/react-query";
import { movCxpApi } from "../services/mov-cxp-api";
import { usePayableInvoiceQueries } from "../../services/payable-invoice-api";
import type {
  PayablePaymentFormData,
  PayableDebitNoteFormData,
  PayableCreditNoteFormData,
} from "../schemas/mov-cxp-schema";

// Payable invoices are keyed by org sequence throughout the feature; the list,
// the specific detail and its movements are all invalidated after a movement.
function useInvalidate() {
  const queryClient = useQueryClient();
  const queries = usePayableInvoiceQueries();

  return (secuencia: number) => {
    queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
    queryClient.invalidateQueries({
      queryKey: queries.keys.detail(secuencia),
    });
    queryClient.invalidateQueries({
      queryKey: queries.keys.movimientos(secuencia),
    });
  };
}

export function useRegistrarPagoPayable() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({
      secuencia,
      data,
    }: {
      secuencia: number;
      data: PayablePaymentFormData;
    }) => movCxpApi.registrarPago(secuencia, data),
    onSuccess: (_res, { secuencia }) => invalidate(secuencia),
  });
}

export function useRegistrarNotaCreditoPayable() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({
      secuencia,
      data,
    }: {
      secuencia: number;
      data: PayableCreditNoteFormData;
    }) => movCxpApi.registrarNotaCredito(secuencia, data),
    onSuccess: (_res, { secuencia }) => invalidate(secuencia),
  });
}

export function useRegistrarNotaDebitoPayable() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({
      secuencia,
      data,
    }: {
      secuencia: number;
      data: PayableDebitNoteFormData;
    }) => movCxpApi.registrarNotaDebito(secuencia, data),
    onSuccess: (_res, { secuencia }) => invalidate(secuencia),
  });
}
