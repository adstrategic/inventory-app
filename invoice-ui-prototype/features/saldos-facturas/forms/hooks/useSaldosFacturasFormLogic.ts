import { useSaldosFacturasForm } from "./useSaldosFacturasForm";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { useFormScroll } from "@/lib/hooks/useFormScroll";
import { Factura } from "../../types/server-types";
import { useSaldosFacturaActions } from "./useSaldosFacturasActions";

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
  const saldosFacturaActions = useSaldosFacturaActions({
    mode,
    factura: initialData,
  });

  // Gestión del estado del formulario
  const { form, processFormData, isDirty } = useSaldosFacturasForm({
    initialData,
    mode,
  });

  // Usar hook de scroll compartido (usado para errores de validación)
  const { scrollToField } = useFormScroll();

  // NOTA: Items se manejan en un formulario separado (useSaldosFacturasItemsForm)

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
        await saldosFacturaActions.handleSubmit(apiData);
      } catch (error) {
        // Delegar manejo de errores al manejador de errores con toast
        handleErrorWithToast(error);
        // No re-lanzar - dejar que el error se muestre en el formulario
      }
    },
    // Callback de error - llamado cuando la validación falla
    (errors) => {
      const firstErrorField = Object.keys(errors)[0];
      // Scroll al primer error
      if (firstErrorField) {
        scrollToField(firstErrorField);
      }
    }
  );

  return {
    form,
    handleSubmit,
    isDirty,
    rootError: form.formState.errors.root,
    handleErrorWithToast,
    isSubmitting: saldosFacturaActions.isSubmitting,
  };
}
