"use client";

import { useState } from "react";
import { DefaultValues, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  payableDebitNoteFormSchema,
  type PayableDebitNoteFormData,
} from "../schemas/mov-cxp-schema";
import { useRegistrarNotaDebitoPayable } from "./useMovCXP";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { toast } from "sonner";
import { combineDateWithCurrentTimeUTC, toDateOnly } from "@/lib/dateUtils";

interface UseDebitNoteManagerOptions {
  onAfterSubmit?: () => void;
}

export function useDebitNoteManager(options?: UseDebitNoteManagerOptions) {
  const [isOpen, setIsOpen] = useState(false);
  const [secuencia, setSecuencia] = useState<number | null>(null);
  const [invoiceCreatedAt, setInvoiceCreatedAt] = useState<Date | null>(null);

  const registrarMutation = useRegistrarNotaDebitoPayable();

  const defaultValues: DefaultValues<PayableDebitNoteFormData> = {
    MCPNroDocumento: "",
    MCPDescripcion: "",
    MCPFecha: new Date(),
  };

  const form = useForm<PayableDebitNoteFormData>({
    resolver: zodResolver(payableDebitNoteFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues,
  });

  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode: "create",
    entityName: "debit note",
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
    if (
      invoiceCreatedAt != null &&
      toDateOnly(data.MCPFecha) < toDateOnly(invoiceCreatedAt)
    ) {
      form.setError("MCPFecha", {
        message: "Date cannot be before the invoice date",
      });
      return;
    }
    try {
      await registrarMutation.mutateAsync({
        secuencia,
        data: { ...data, MCPFecha: combineDateWithCurrentTimeUTC(data.MCPFecha) },
      });
      toast.success("Debit note registered successfully");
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
    isMutating: registrarMutation.isPending,
  };
}
