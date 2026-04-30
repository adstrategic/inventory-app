import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import {
  supplierFormSchema,
  type CreateSupplierData,
  transformFromApiFormat,
} from "../forms/supplier-form-schema";
import type { Proveedor } from "@/lib/api/proveedores";
import { useDirtyFields } from "@/lib/hooks/useDirtyFields";
import { useFormErrorHandler } from "@/lib/hooks/useFormErrorHandler";
import { useFormScroll } from "@/lib/hooks/useFormScroll";
import { useFormReset } from "@/lib/hooks/useFormReset";

interface UseSupplierFormProps {
  initialData: Proveedor | null;
  mode: "create" | "edit";
  isLoading?: boolean;
}

export function useSupplierForm({
  initialData,
  mode,
  isLoading = false,
}: UseSupplierFormProps) {
  // Use shared reset hook
  const defaultValues: CreateSupplierData = {
    MPDescripcion: "",
    MPResponsable: "",
    MPDireccion: "",
    MPCiudadId: 0,
    MPTelefono1: "",
    MPTelefono2: null,
    MPCorreo1: "",
    MPCorreo2: null,
    MPNro: "",
    MPRetencion: "NO",
  };

  const form = useForm<CreateSupplierData>({
    resolver: zodResolver(supplierFormSchema),
    mode: "onSubmit", // Don't validate until submit
    reValidateMode: "onChange", // After submit, revalidate on every change
    criteriaMode: "all", // Show all errors for a field
    defaultValues,
  });

  // Use dirty fields hook for extracting only changed fields
  const { getDirtyValues, hasDirtyFields } = useDirtyFields(form);

  // Use shared error handler
  const { handleFormError, backendErrorField, setBackendErrorField } =
    useFormErrorHandler({
      form,
      mode,
      entityName: "supplier",
    });

  // Use shared scroll hook
  const { scrollToField } = useFormScroll();

  const { resetForm } = useFormReset({
    form,
    mode,
    initialData,
    transformFromApi: transformFromApiFormat,
    defaultValues,
  });

  // Reset form when initial data changes (for edit mode)
  useEffect(() => {
    if (mode === "edit" && initialData) {
      const formData = transformFromApiFormat(initialData);
      form.reset(formData);
    } else if (mode === "create") {
      form.reset(defaultValues);
    }
  }, [initialData, mode, form]);

  // Process form data before submission
  const processFormData = (data: CreateSupplierData) => {
    // For edit mode, only send dirty (changed) fields for PATCH optimization
    // For create mode, send all fields
    const dataToSubmit = mode === "edit" ? getDirtyValues(data) : data;

    return dataToSubmit;
  };

  // Check if form has been modified
  const isDirty = form.formState.isDirty;
  const isValid = form.formState.isValid;
  const errors = form.formState.errors;

  return {
    form,
    processFormData,
    handleFormError,
    resetForm,
    scrollToField,
    isDirty,
    isValid,
    errors,
    isLoading,
    hasDirtyFields, // Expose dirty fields status
    backendErrorField, // Expose for debugging
    setBackendErrorField, // Expose for manual control
    // Expose form methods for advanced usage
    setValue: form.setValue,
    getValues: form.getValues,
    watch: form.watch,
    clearErrors: form.clearErrors,
    setError: form.setError,
  };
}
