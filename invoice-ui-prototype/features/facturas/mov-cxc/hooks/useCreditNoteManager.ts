"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  creditNoteFormSchema,
  type CreditNoteFormData,
} from "../schemas/mov-cxc-schema";
import { useRegistrarNotaCredito } from "./useMovCXC";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { toast } from "sonner";

interface UseCreditNoteManagerOptions {
  onAfterSubmit?: () => void;
}

export function useCreditNoteManager(options?: UseCreditNoteManagerOptions) {
  // === UI STATE ===
  const [isOpen, setIsOpen] = useState(false);
  const [facturaId, setFacturaId] = useState<number | null>(null);

  // === MUTATIONS ===
  const registrarNotaCreditoMutation = useRegistrarNotaCredito();

  // === FORM CONFIGURATION ===
  const defaultValues: CreditNoteFormData = {
    MCValor: 0,
    MCNroDocumento: "",
    MCDescripcion: "",
  };

  const form = useForm<CreditNoteFormData>({
    resolver: zodResolver(creditNoteFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues,
  });

  // Form error handler
  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode: "create",
    entityName: "credit note",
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
        await registrarNotaCreditoMutation.mutateAsync({
          facturaId,
          data,
        });

        toast.success("Credit note registered successfully");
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
    isMutating: registrarNotaCreditoMutation.isPending,
  };
}
