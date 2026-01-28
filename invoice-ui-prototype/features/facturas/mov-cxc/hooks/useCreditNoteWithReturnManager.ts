"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  creditNoteWithReturnFormSchema,
  type CreditNoteWithReturnFormData,
} from "../schemas/mov-cxc-schema";
import { useRegistrarNotaCreditoConDevolucion } from "./useMovCXC";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { toast } from "sonner";

interface UseCreditNoteWithReturnManagerOptions {
  onAfterSubmit?: () => void;
}

export function useCreditNoteWithReturnManager(
  options?: UseCreditNoteWithReturnManagerOptions
) {
  // === UI STATE ===
  const [isOpen, setIsOpen] = useState(false);
  const [facturaId, setFacturaId] = useState<number | null>(null);

  // === MUTATIONS ===
  const registrarNotaCreditoConDevolucionMutation =
    useRegistrarNotaCreditoConDevolucion();

  // === FORM CONFIGURATION ===
  const defaultValues: CreditNoteWithReturnFormData = {
    MCNroDocumento: "",
    MCDescripcion: "",
    items: [],
  };

  const form = useForm<CreditNoteWithReturnFormData>({
    resolver: zodResolver(creditNoteWithReturnFormSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
    defaultValues,
  });

  // Form error handler
  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode: "create",
    entityName: "credit note with return",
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
        await registrarNotaCreditoConDevolucionMutation.mutateAsync({
          facturaId,
          data,
        });

        toast.success("Credit note with return registered successfully");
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
    isMutating: registrarNotaCreditoConDevolucionMutation.isPending,
  };
}
