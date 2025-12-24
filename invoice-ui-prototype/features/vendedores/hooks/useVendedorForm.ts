"use client";

// React
import { useEffect, useState } from "react";

// React Hook Form
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

// Types
import type { Vendedor } from "../types/server-types";

// Hooks
import { useDirtyFields } from "@/lib/hooks/useDirtyFields";

// Schemas
import {
  vendedorFormSchema,
  type CreateVendedorData,
} from "../schemas/vendedor-form-schema";

// Utils
import { transformFromApiFormat } from "../lib/utils";

interface UseVendedorFormProps {
  initialData?: Vendedor | null;
  mode: "create" | "edit";
  isLoading?: boolean;
}

export function useVendedorForm({
  initialData,
  mode,
  isLoading = false,
}: UseVendedorFormProps) {
  // Track which field caused the backend error for smart clearing
  const [backendErrorField, setBackendErrorField] = useState<string | null>(
    null
  );
  const defaultValues: CreateVendedorData = {
    VNombre: "",
    VCorreo: "",
    VTelefono: "",
    VNitCedula: "",
  };

  const form = useForm<CreateVendedorData>({
    resolver: zodResolver(vendedorFormSchema),
    mode: "onSubmit", // Don't validate until submit
    reValidateMode: "onChange", // After submit, revalidate on every change
    criteriaMode: "all", // Show all errors for a field
    values:
      mode === "edit" && initialData
        ? transformFromApiFormat(initialData)
        : defaultValues,
  });

  // Use dirty fields hook for extracting only changed fields
  const { getDirtyValues, hasDirtyFields } = useDirtyFields(form);

  // Smart backend error clearing - only clear when user types in the field that caused the error
  useEffect(() => {
    const subscription = form.watch((value, { name, type }) => {
      // Only clear root error on actual user input, not on programmatic changes
      // Skip if name is undefined (bulk updates) or type is undefined (initial render)
      if (!name || !type) return;

      if (form.formState.errors.root) {
        // If we know which field caused the error, only clear when that field changes
        if (backendErrorField) {
          if (name === backendErrorField) {
            form.clearErrors("root");
            setBackendErrorField(null);
          }
        } else {
          // If we don't know the field, clear on any field change
          form.clearErrors("root");
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [form, backendErrorField]);

  // Process form data before submission
  const processFormData = (data: CreateVendedorData) => {
    // For edit mode, only send dirty (changed) fields for PATCH optimization
    // For create mode, send all fields
    const dataToSubmit = mode === "edit" ? getDirtyValues(data) : data;

    // Transform to API format (handles partial data for edit mode)
    return dataToSubmit;
  };

  // Utility to scroll to a field and focus it
  const scrollToField = (fieldName: string) => {
    // Use setTimeout to ensure the error is rendered in the DOM first
    setTimeout(() => {
      const element = document.querySelector(`[name="${fieldName}"]`);

      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

        // Focus the field for better UX
        if (element instanceof HTMLElement) {
          element.focus();
        }
      }
    }, 100);
  };

  // Error handler for form submission
  const handleFormError = (error: any) => {
    console.log("🔴 Backend error received:", error);

    // Check if this is a validation error with field-specific details
    if (error.validationErrors && Array.isArray(error.validationErrors)) {
      console.log("✅ Found validation errors:", error.validationErrors);

      let hasSetFieldError = false;
      let firstErrorField: string | null = null;

      // Set errors on specific fields
      error.validationErrors.forEach((validationError: any) => {
        const fieldPath = validationError.path[0]; // Get first element of path array
        const message = validationError.message;

        console.log(`Setting error on field: ${fieldPath} - ${message}`);

        // Check if this field exists in our form
        if (fieldPath && fieldPath in form.getValues()) {
          form.setError(fieldPath as any, {
            type: "manual",
            message: message,
          });
          hasSetFieldError = true;

          // Set the first detected field for smart clearing
          if (!backendErrorField) {
            setBackendErrorField(fieldPath);
          }

          // Track the first error field for scrolling
          if (!firstErrorField) {
            firstErrorField = fieldPath;
          }
        }
      });

      // If we successfully set field errors, scroll to the first one
      if (hasSetFieldError && firstErrorField) {
        console.log("✅ Field-specific errors set successfully");
        scrollToField(firstErrorField);
        return;
      }
    }

    let errorMessage =
      error?.message || "An error occurred while saving the client";

    // Set a general error on the form (will appear at the top)
    form.setError("root", {
      type: "manual",
      message: errorMessage,
    });

    // Scroll to the root error alert (wait for it to render)
    setTimeout(() => {
      // Try to find the alert element (root error)
      const alertElement = document.querySelector('[role="alert"]');

      if (alertElement) {
        alertElement.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }, 100);
  };

  // Reset form to initial state
  const resetForm = () => {
    // Clear any root errors
    form.clearErrors("root");

    if (mode === "edit" && initialData) {
      const formData = transformFromApiFormat(initialData);
      form.reset(formData);
    } else {
      form.reset({
        VNombre: "",
        VCorreo: "",
        VTelefono: "",
        VNitCedula: "",
      });
    }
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
