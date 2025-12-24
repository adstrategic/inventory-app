import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import {
  clientFormSchema,
  type ClientFormData,
  transformFromApiFormat,
  ActualizarClienteData,
} from "../schemas/client-form-schema";
import type { Cliente } from "@/features/clients";
import { useDirtyFields } from "@/lib/hooks/useDirtyFields";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { useFormScroll } from "@/lib/hooks/useFormScroll";
import { useFormReset } from "@/lib/hooks/useFormReset";

interface UseClientFormProps {
  initialData: Cliente | null;
  mode: "create" | "edit";
  isLoading?: boolean;
  onSubmit: (data: ClientFormData | ActualizarClienteData) => Promise<void>;
}

export function useClientForm({
  initialData,
  mode,
  isLoading = false,
  onSubmit,
}: UseClientFormProps) {
  // Use shared reset hook
  const defaultValues: ClientFormData = {
    CNitCedula: "",
    CRazonSocial: "",
    CNombreCliente: "",
    CDireccion: "",
    CTelefono1: "",
    CTelefono2: null,
    CCorreo1: "",
    CCorreo2: null,
    CCiudadId: 0,
    CVendedorVId: 0,
    CDiasParaVencerFactura: 30,
    CRecordatorioPostVencido: 5,
    CCupoAutorizado: 0,
    CAbonos: 0,
    CFechaIngreso: new Date(),
  };

  const form = useForm<ClientFormData>({
    resolver: zodResolver(clientFormSchema),
    mode: "onSubmit", // Don't validate until submit
    reValidateMode: "onChange", // After submit, revalidate on every change
    criteriaMode: "all", // Show all errors for a field
    defaultValues,
    values:
      mode === "edit" && initialData
        ? transformFromApiFormat(initialData)
        : undefined, // Use 'values' instead of 'defaultValues' for dynamic sync
  });

  // Use dirty fields hook for extracting only changed fields
  const { getDirtyValues } = useDirtyFields(form);

  // Use shared error handler
  const { handleErrorWithToast } = useFormErrorHandler({
    form,
    mode,
    entityName: "client",
  });

  // Use shared scroll hook (used for validation errors)
  const { scrollToField } = useFormScroll();

  const { resetForm } = useFormReset({
    form,
    mode,
    initialData,
    transformFromApi: transformFromApiFormat,
    defaultValues,
  });

  // Process form data before submission
  const processFormData = (data: ClientFormData) => {
    // For edit mode, only send dirty (changed) fields for PATCH optimization
    // For create mode, send all fields
    const dataToSubmit = mode === "edit" ? getDirtyValues(data) : data;

    // Transform to API format (handles partial data for edit mode)
    return dataToSubmit;
  };

  const handleSubmit = form.handleSubmit(
    // Success callback - called when validation passes
    async (data) => {
      try {
        const apiData = processFormData(data);
        await onSubmit(apiData);
      } catch (error) {
        // Handle form error (set root error for display)
        handleErrorWithToast(error);
      }
    },
    // Error callback - called when validation fails
    (errors) => {
      // Get first error field
      const firstErrorField = Object.keys(errors)[0];

      // Scroll to first error
      if (firstErrorField) {
        scrollToField(firstErrorField);
      }
    }
  );

  // Check if form has been modified
  const isDirty = form.formState.isDirty;
  const isValid = form.formState.isValid;
  const errors = form.formState.errors;

  return {
    form,
    processFormData,
    resetForm,
    handleSubmit,
    isDirty,
    isValid,
    errors,
    isLoading,
    // Expose form methods for advanced usage
    setValue: form.setValue,
    getValues: form.getValues,
    watch: form.watch,
    clearErrors: form.clearErrors,
    setError: form.setError,
  };
}
