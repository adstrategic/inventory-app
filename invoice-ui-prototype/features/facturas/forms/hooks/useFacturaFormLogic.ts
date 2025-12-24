import { useFieldArray, useWatch } from "react-hook-form";
import { useFacturaForm } from "./useFacturaForm";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { useFormScroll } from "@/lib/hooks/useFormScroll";
import { Factura } from "../../types/server-types";
import { useFacturaActions } from "./useFacturaActions";
import { useEffect } from "react";

interface UseFacturaFormLogicProps {
  initialData?: Factura;
  mode: "create" | "edit" | "emit";
}

/**
 * Hook principal que orquesta toda la lógica del formulario.
 * Responsabilidad única: Orquestar las preocupaciones de la lógica del formulario
 */
export function useFacturaFormLogic({
  initialData,
  mode,
}: UseFacturaFormLogicProps) {
  const facturaActions = useFacturaActions({
    mode,
    factura: initialData,
  });

  // Gestión del estado del formulario
  const { form, processFormData, isDirty } = useFacturaForm({
    initialData,
    mode,
  });

  // Usar hook de scroll compartido (usado para errores de validación)
  const { scrollToField } = useFormScroll();

  // Gestión de field array para items
  // Para facturas manuales: solo permitimos 1 item
  const { fields, append, remove, replace } = useFieldArray({
    control: form.control,
    name: "facturau",
  });

  useEffect(() => {
    if (initialData?.facturau) {
      const transformedItems = initialData.facturau.map((item) => ({
        FUInvcaruniId: item.FUInvcaruniId,
        FUVrUnitario: Number(item.FUVrUnitario),
      }));
      replace(transformedItems);
    }
  }, [initialData, replace]);

  // Observar items para cálculo de totales
  const watchedItems = useWatch({
    control: form.control,
    name: "facturau",
  });

  // Manejo de errores con toast
  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode,
    entityName: "invoice",
  });

  // Submit del formulario con validación y auto-scroll
  const handleSubmit = form.handleSubmit(
    // Callback de éxito - llamado cuando la validación pasa
    async (data) => {
      try {
        const apiData = processFormData(data);
        await facturaActions.handleSubmit(apiData);
      } catch (error) {
        console.log("error", error);
        // Delegar manejo de errores al manejador de errores con toast
        handleErrorWithToast(error);
        // No re-lanzar - dejar que el error se muestre en el formulario
      }
    },
    // Callback de error - llamado cuando la validación falla
    (errors) => {
      console.log("errors", errors);
      const firstErrorField = Object.keys(errors)[0];
      // Scroll al primer error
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
    handleErrorWithToast,
    isSubmitting: facturaActions.isSubmitting,
  };
}









