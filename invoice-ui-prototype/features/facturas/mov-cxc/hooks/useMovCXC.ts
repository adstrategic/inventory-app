import { useMutation, useQueryClient } from "@tanstack/react-query";
import { movCxcApi } from "../services/mov-cxc-api";
import { useFacturaQueries } from "../../services/factura-api";
import type {
  PaymentFormData,
  DebitNoteFormData,
  CreditNoteFormData,
  CreditNoteWithReturnFormData,
} from "../schemas/mov-cxc-schema";

// Hook for registering a payment
export function useRegistrarPago() {
  const queryClient = useQueryClient();
  const queries = useFacturaQueries();

  return useMutation({
    mutationFn: ({
      facturaId,
      data,
    }: {
      facturaId: number;
      data: PaymentFormData;
    }) => movCxcApi.registrarPago(facturaId, data),
    onSuccess: (updatedFactura) => {
      console.log(updatedFactura, "updatedFactura");
      // Invalidate factura lists and the specific factura detail
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(updatedFactura.FGOrgSecuencia),
      });
    },
  });
}

// Hook for registering a debit note
export function useRegistrarNotaDebito() {
  const queryClient = useQueryClient();
  const queries = useFacturaQueries();

  return useMutation({
    mutationFn: ({
      facturaId,
      data,
    }: {
      facturaId: number;
      data: DebitNoteFormData;
    }) => movCxcApi.registrarNotaDebito(facturaId, data),
    onSuccess: (updatedFactura) => {
      // Invalidate factura lists and the specific factura detail
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(updatedFactura.FGOrgSecuencia),
      });
    },
  });
}

// Hook for registering a simple credit note
export function useRegistrarNotaCredito() {
  const queryClient = useQueryClient();
  const queries = useFacturaQueries();

  return useMutation({
    mutationFn: ({
      facturaId,
      data,
    }: {
      facturaId: number;
      data: CreditNoteFormData;
    }) => movCxcApi.registrarNotaCredito(facturaId, data),
    onSuccess: (updatedFactura) => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(updatedFactura.FGOrgSecuencia),
      });
    },
  });
}

// Hook for registering credit note with return
export function useRegistrarNotaCreditoConDevolucion() {
  const queryClient = useQueryClient();
  const queries = useFacturaQueries();

  return useMutation({
    mutationFn: ({
      facturaId,
      data,
    }: {
      facturaId: number;
      data: CreditNoteWithReturnFormData;
    }) => movCxcApi.registrarNotaCreditoConDevolucion(facturaId, data),
    onSuccess: (updatedFactura) => {
      queryClient.invalidateQueries({ queryKey: queries.keys.lists() });
      queryClient.invalidateQueries({
        queryKey: queries.keys.detail(updatedFactura.FGOrgSecuencia),
      });
    },
  });
}
