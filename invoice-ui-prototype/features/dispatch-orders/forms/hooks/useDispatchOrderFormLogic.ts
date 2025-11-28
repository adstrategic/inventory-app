import { useFieldArray, useWatch } from "react-hook-form";
import { useDispatchOrderForm } from "./useDispatchOrderForm";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { useFormScroll } from "@/lib/hooks/useFormScroll";
import { DispatchOrder } from "../../types/server-types";
import { useDispatchOrderActions } from "./useDispatchOrderActions";
import { useEffect } from "react";

interface UseDispatchOrderFormLogicProps {
  initialData?: DispatchOrder;
  mode: "create" | "edit" | "emit";
}

/**
 * Main hook that orchestrates all form logic.
 * Single Responsibility: Orchestrating form logic concerns
 */
export function useDispatchOrderFormLogic({
  initialData,
  mode,
}: UseDispatchOrderFormLogicProps) {
  const dispatchOrderActions = useDispatchOrderActions({
    mode,
    dispatchOrder: initialData,
  });

  // Form state management
  const { form, processFormData, isDirty } = useDispatchOrderForm({
    initialData,
    mode,
  });

  // Use shared scroll hook (used for validation errors)
  const { scrollToField } = useFormScroll();

  // Field array management for items
  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "dispatchOrderU",
  });

  useEffect(() => {
    if (initialData?.dispatchOrderU) {
      const transformedItems = initialData.dispatchOrderU.map((item) => ({
        DOUInvcaruniId: item.DOUInvcaruniId,
        DOUCantidad: Number(item.DOUCantidad),
        DOUVrUnitario: Number(item.DOUVrUnitario),
        DOUDescuento: Number(item.DOUDescuento),
        DOUTieneImpuesto: item.DOUTieneImpuesto,
        DOULote: item.DOULote || null,
        DOUReservar: item.DOUReservar,
      }));
      replace(transformedItems);
    }
  }, [initialData, replace]);

  // Watch items for totals calculation
  const watchedItems = useWatch({
    control: form.control,
    name: "dispatchOrderU",
  });

  // Error handling with toast
  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode,
    entityName: "dispatch order",
  });

  // Form submission with validation and auto-scroll
  const handleSubmit = form.handleSubmit(
    // Success callback - called when validation passes
    async (data) => {
      try {
        const apiData = processFormData(data);
        await dispatchOrderActions.handleSubmit(apiData);
      } catch (error) {
        console.log("error", error);
        // Delegate error handling to error handler with toast
        handleErrorWithToast(error);
        // Don't re-throw - let the error display in the form
      }
    },
    // Error callback - called when validation fails
    (errors) => {
      console.log("errors", errors);
      const firstErrorField = Object.keys(errors)[0];
      // Scroll to first error
      if (firstErrorField) {
        scrollToField(firstErrorField);
      }
    }
  );

  return {
    form,
    fields,
    append,
    remove,
    watchedItems,
    handleSubmit,
    isDirty,
    rootError: form.formState.errors.root,
    handleErrorWithToast, // Expose for use in header creation error handling
    isSubmitting: dispatchOrderActions.isSubmitting,
  };
}
