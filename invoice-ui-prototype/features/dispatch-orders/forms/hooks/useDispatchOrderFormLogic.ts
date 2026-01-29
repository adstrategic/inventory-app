import { useFieldArray, useWatch } from "react-hook-form";
import { useDispatchOrderForm } from "./useDispatchOrderForm";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { useFormScroll } from "@/lib/hooks/useFormScroll";
import { DispatchOrder } from "../../types/server-types";
import type { ServerDispatchOrderItem } from "../../types/server-types";
import { useDispatchOrderActions } from "./useDispatchOrderActions";
import { useEffect } from "react";

function transformServerItemToFormItem(serverItem: ServerDispatchOrderItem) {
  return {
    DOUId: serverItem.DOUId,
    DOUInvcaruniId: serverItem.DOUInvcaruniId,
    DOUCantidad: Number(serverItem.DOUCantidad),
    DOUVrUnitario: Number(serverItem.DOUVrUnitario),
    DOUDescuento: Number(serverItem.DOUDescuento),
    DOUTieneImpuesto: serverItem.DOUTieneImpuesto,
    DOULote: serverItem.DOULote,
    DOUNroDocumento: serverItem.DOUNroDocumento,
    DOUReservar: serverItem.DOUReservar,
  };
}

interface UseDispatchOrderFormLogicProps {
  initialData?: DispatchOrder;
  mode: "create" | "edit" | "emit";
}

/**
 * Main hook that orchestrates all form logic.
 * Single Responsibility: Orchestrating form logic concerns
 *
 * Note: With the new real-time architecture:
 * - CREATE mode: Form submit creates header, then redirects to edit page
 * - EDIT mode: Form submit updates header fields only (items saved in real-time)
 * - EMIT mode: Form submit emits the dispatch order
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
  // Note: Items in form state are for UI only (useFieldArray)
  // Actual item persistence happens via real-time API calls in DispatchOrderItemRow
  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "dispatchOrderU",
  });

  // Sync form items with server data when initialData changes.
  // Preserve current row order by merging server data by DOUId instead of replacing.
  useEffect(() => {
    if (!initialData?.dispatchOrderU) return;

    const serverItems = initialData.dispatchOrderU;
    const serverMap = new Map(serverItems.map((i) => [i.DOUId, i]));
    const currentRows = form.getValues().dispatchOrderU;

    // First load or no existing rows: use server order with DOUId included
    if (!currentRows?.length) {
      replace(serverItems.map(transformServerItemToFormItem));
      return;
    }

    // Preserve current order: drop rows whose DOUId is no longer on server, update others from server
    let merged = currentRows.filter(
      (row) => row.DOUId == null || serverMap.has(row.DOUId),
    );
    merged = merged.map((row) =>
      row.DOUId != null && serverMap.has(row.DOUId)
        ? transformServerItemToFormItem(serverMap.get(row.DOUId)!)
        : row,
    );

    // Append server-only items (e.g. added elsewhere or by add-item API)
    for (const id of serverMap.keys()) {
      if (!merged.some((m) => m.DOUId === id)) {
        merged.push(transformServerItemToFormItem(serverMap.get(id)!));
      }
    }

    replace(merged);
  }, [initialData, replace, form]);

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
  // Used in all modes: CREATE (creates header), EDIT (updates header), EMIT (emits order)
  const handleSubmit = form.handleSubmit(
    // Success callback - called when validation passes
    async (data) => {
      try {
        // processFormData removes items - only header fields are sent
        const apiData = processFormData(data);
        await dispatchOrderActions.handleSubmit(apiData);
      } catch (error) {
        // Delegate error handling to error handler with toast
        handleErrorWithToast(error);
        // Don't re-throw - let the error display in the form
      }
    },
    // Error callback - called when validation fails
    (errors) => {
      const firstErrorField = Object.keys(errors)[0];
      // Scroll to first error
      if (firstErrorField) {
        scrollToField(firstErrorField);
      }
    },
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
