import { useMutation, useQueryClient } from "@tanstack/react-query";
import { movCxpApi } from "../services/mov-cxp-api";
import type {
  PayablePaymentFormData,
  PayableDebitNoteFormData,
  PayableCreditNoteFormData,
} from "../schemas/mov-cxp-schema";

// Payable invoices are keyed by org sequence throughout the feature; both the
// list and the specific detail query are invalidated after every movement.
function useInvalidate() {
  const queryClient = useQueryClient();
  return (secuencia: number) => {
    queryClient.invalidateQueries({ queryKey: ["payableInvoices", "list"] });
    queryClient.invalidateQueries({
      queryKey: ["payableInvoices", "detail", secuencia],
    });
    queryClient.invalidateQueries({
      queryKey: ["payableInvoices", "movimientos", secuencia],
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
