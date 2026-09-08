"use client";

import { useState } from "react";
import { DefaultValues, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  debitNoteFormSchema,
  type DebitNoteFormData,
} from "../schemas/mov-cxc-schema";
import { useRegistrarNotaDebito } from "./useMovCXC";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { toast } from "sonner";
import { combineDateWithCurrentTimeUTC } from "@/lib/dateUtils";

interface UseDebitNoteManagerOptions {
  onAfterSubmit?: () => void;
}

export function useDebitNoteManager(options?: UseDebitNoteManagerOptions) {
  // === UI STATE ===
  const [isOpen, setIsOpen] = useState(false);
  const [facturaId, setFacturaId] = useState<number | null>(null);
  const [invoiceCreatedAt, setInvoiceCreatedAt] = useState<Date | null>(null);

  // === MUTATIONS ===
  const registrarNotaDebitoMutation = useRegistrarNotaDebito();

  // === FORM CONFIGURATION ===
  const defaultValues: DefaultValues<DebitNoteFormData> = {
    MCNroDocumento: "",
    MCDescripcion: "",
    MCFecha: new Date(),
  };

  const form = useForm<DebitNoteFormData>({
    resolver: zodResolver(debitNoteFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues,
  });

  // Form error handler
  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode: "create",
    entityName: "debit note",
  });

  // === HANDLERS ===

  // Open modal for a specific invoice
  const open = (invoiceId: number, invoiceCreatedAtDate: Date) => {
    setFacturaId(invoiceId);
    setInvoiceCreatedAt(invoiceCreatedAtDate);
    form.reset(defaultValues);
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
        const dataToSend = {
          ...data,
          MCFecha: combineDateWithCurrentTimeUTC(data.MCFecha),
        };
        await registrarNotaDebitoMutation.mutateAsync({
          facturaId,
          data: dataToSend,
        });

        toast.success("Debit note registered successfully");
        close();
        options?.onAfterSubmit?.();
      } catch (error) {
        handleErrorWithToast(error);
      }
    },
    (errors) => {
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
    isMutating: registrarNotaDebitoMutation.isPending,
  };
}
