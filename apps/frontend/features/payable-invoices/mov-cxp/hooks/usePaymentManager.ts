"use client";

import { useState } from "react";
import { DefaultValues, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  payablePaymentFormSchema,
  type PayablePaymentFormData,
} from "../schemas/mov-cxp-schema";
import { useRegistrarPagoPayable } from "./useMovCXP";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { toast } from "sonner";
import { combineDateWithCurrentTimeUTC } from "@/lib/dateUtils";

interface UsePaymentManagerOptions {
  onAfterSubmit?: () => void;
}

export function usePaymentManager(options?: UsePaymentManagerOptions) {
  const [isOpen, setIsOpen] = useState(false);
  const [secuencia, setSecuencia] = useState<number | null>(null);
  const [invoiceCreatedAt, setInvoiceCreatedAt] = useState<Date | null>(null);

  const registrarPagoMutation = useRegistrarPagoPayable();

  const defaultValues: DefaultValues<PayablePaymentFormData> = {
    MCPTipoPago: "CONTADO",
    MCPNroDocumento: "",
    MCPDescripcion: "",
    MCPFecha: new Date(),
    walletDetails: undefined,
    creditCardDetails: undefined,
    transferDetails: undefined,
    checkDetails: undefined,
  };

  const form = useForm<PayablePaymentFormData>({
    resolver: zodResolver(payablePaymentFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues,
  });

  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode: "create",
    entityName: "payment",
  });

  const open = (invoiceSecuencia: number, invoiceCreatedAtDate: Date) => {
    setSecuencia(invoiceSecuencia);
    setInvoiceCreatedAt(invoiceCreatedAtDate);
    form.reset(defaultValues);
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setSecuencia(null);
    setInvoiceCreatedAt(null);
    form.reset(defaultValues);
  };

  const onSubmit = form.handleSubmit(async (data) => {
    if (secuencia == null) {
      toast.error("No payable invoice selected");
      return;
    }

    // No lower bound against the invoice date: a payment or note is often
    // agreed before the invoice it settles — negotiated ahead of dispatch or
    // invoicing — so a movement dated earlier is legitimate. The form still
    // refuses future dates via disableFutureDates, and the backend imposes no
    // date order either.

    try {
      await registrarPagoMutation.mutateAsync({
        secuencia,
        data: { ...data, MCPFecha: combineDateWithCurrentTimeUTC(data.MCPFecha) },
      });
      toast.success("Payment registered successfully");
      close();
      options?.onAfterSubmit?.();
    } catch (error) {
      handleErrorWithToast(error);
    }
  });

  return {
    isOpen,
    open,
    close,
    invoiceCreatedAt,
    form,
    onSubmit,
    isMutating: registrarPagoMutation.isPending,
  };
}
