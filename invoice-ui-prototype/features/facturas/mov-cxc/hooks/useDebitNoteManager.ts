"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  debitNoteFormSchema,
  type DebitNoteFormData,
} from "../schemas/mov-cxc-schema";
import { useRegistrarNotaDebito } from "./useMovCXC";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { toast } from "sonner";

interface UseDebitNoteManagerOptions {
  onAfterSubmit?: () => void;
}

export function useDebitNoteManager(options?: UseDebitNoteManagerOptions) {
  // === UI STATE ===
  const [isOpen, setIsOpen] = useState(false);
  const [facturaId, setFacturaId] = useState<number | null>(null);

  // === MUTATIONS ===
  const registrarNotaDebitoMutation = useRegistrarNotaDebito();

  // === FORM CONFIGURATION ===
  const defaultValues: DebitNoteFormData = {
    MCValor: 0,
    MCNroDocumento: 0,
    MCDescripcion: "",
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
        await registrarNotaDebitoMutation.mutateAsync({
          facturaId,
          data,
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
          `[name="${firstErrorField}"]`
        ) as HTMLElement;
        element?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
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
    isMutating: registrarNotaDebitoMutation.isPending,
  };
}


