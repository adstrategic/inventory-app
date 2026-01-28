"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  paymentFormSchema,
  type PaymentFormData,
} from "../schemas/mov-cxc-schema";
import { useRegistrarPago } from "./useMovCXC";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { toast } from "sonner";

interface UsePaymentManagerOptions {
  onAfterSubmit?: () => void;
}

export function usePaymentManager(options?: UsePaymentManagerOptions) {
  // === UI STATE ===
  const [isOpen, setIsOpen] = useState(false);
  const [facturaId, setFacturaId] = useState<number | null>(null);

  // === MUTATIONS ===
  const registrarPagoMutation = useRegistrarPago();

  // === FORM CONFIGURATION ===
  const defaultValues: PaymentFormData = {
    MCValor: 0,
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

  // Open modal for a specific invoice
  const open = (invoiceId: number) => {
    setFacturaId(invoiceId);
    form.reset(defaultValues);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setFacturaId(null);
    form.reset(defaultValues);
  };

  // Form submission
  const onSubmit = form.handleSubmit(
    async (data) => {
      if (!facturaId) {
        toast.error("No invoice selected");
        return;
      }

      try {
        await registrarPagoMutation.mutateAsync({
          facturaId,
          data,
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

    // Form
    form,
    onSubmit,
    isMutating: registrarPagoMutation.isPending,
  };
}
