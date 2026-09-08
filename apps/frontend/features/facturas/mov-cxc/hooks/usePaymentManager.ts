"use client";

import { useState } from "react";
import { DefaultValues, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  paymentFormSchema,
  type PaymentFormData,
} from "../schemas/mov-cxc-schema";
import type { TipoPago } from "../../types/server-types";
import { useRegistrarPago } from "./useMovCXC";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { toast } from "sonner";
import { combineDateWithCurrentTimeUTC } from "@/lib/dateUtils";

interface UsePaymentManagerOptions {
  onAfterSubmit?: () => void;
}

export function usePaymentManager(options?: UsePaymentManagerOptions) {
  // === UI STATE ===
  const [isOpen, setIsOpen] = useState(false);
  const [facturaId, setFacturaId] = useState<number | null>(null);
  const [invoiceCreatedAt, setInvoiceCreatedAt] = useState<Date | null>(null);

  // === MUTATIONS ===
  const registrarPagoMutation = useRegistrarPago();

  // === FORM CONFIGURATION ===
  const defaultValues: DefaultValues<PaymentFormData> = {
    MCTipoPago: "CONTADO",
    MCNroDocumento: "",
    MCDescripcion: "",
    MCFecha: new Date(),
    walletDetails: undefined,
    creditCardDetails: undefined,
    transferDetails: undefined,
    checkDetails: undefined,
  };

  const form = useForm<PaymentFormData>({
    resolver: zodResolver(paymentFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues,
  });

  // Form error handler
  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode: "create",
    entityName: "payment",
  });

  // === HANDLERS ===

  // Open modal for a specific invoice (invoicePaymentType defaults the payment type selector)
  const open = (
    invoiceId: number,
    invoiceCreatedAtDate: Date,
    invoicePaymentType?: TipoPago,
  ) => {
    setFacturaId(invoiceId);
    setInvoiceCreatedAt(invoiceCreatedAtDate);
    form.reset({
      ...defaultValues,
      MCTipoPago: invoicePaymentType ?? defaultValues.MCTipoPago,
    });
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setFacturaId(null);
    setInvoiceCreatedAt(null);
    form.reset(defaultValues);
  };

  // Form submission
  const onSubmit = form.handleSubmit(
    async (data) => {
      if (!facturaId) {
        toast.error("No invoice selected");
        return;
      }

      // No lower bound against the invoice date: a payment or note is often
      // agreed before the invoice it settles — negotiated ahead of dispatch or
      // invoicing — so a movement dated earlier is legitimate. The form still
      // refuses future dates via disableFutureDates, and the backend imposes no
      // date order either.

      try {
        const mcFechaToSend = combineDateWithCurrentTimeUTC(data.MCFecha);

        const dataToSend = {
          ...data,
          MCFecha: mcFechaToSend,
        };

        await registrarPagoMutation.mutateAsync({
          facturaId,
          data: dataToSend,
        });

        toast.success("Payment registered successfully");
        close();
        options?.onAfterSubmit?.();
      } catch (error) {
        handleErrorWithToast(error);
      }
    },
    (errors) => {
      console.log(errors);
      // Scroll to first error field if needed
      const firstErrorField = Object.keys(errors)[0];
      if (firstErrorField) {
        const element = document.querySelector(
          `[name="${firstErrorField}"]`,
        ) as HTMLElement;
        element?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    },
  );

  return {
    // Modal state
    isOpen,
    open,
    close,
    facturaId,
    invoiceCreatedAt,

    // Form
    form,
    onSubmit,
    isMutating: registrarPagoMutation.isPending,
  };
}
