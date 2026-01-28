import { useCallback } from "react";
import { UseFormReturn, FieldValues, DefaultValues } from "react-hook-form";

interface UseFormResetProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  mode: "create" | "edit" | "emit";
  initialData: any | null;
  transformFromApi?: (data: any) => T;
  defaultValues: DefaultValues<T>;
}

/**
 * Shared hook for resetting forms
 * Extracted from common form patterns for reusability
 *
 * @returns Function to reset form to initial state
 */
export function useFormReset<T extends FieldValues>({
  form,
  mode,
  initialData,
  transformFromApi,
  defaultValues,
}: UseFormResetProps<T>) {
  /**
   * Reset form to initial state
   * - In edit/emit mode: resets to initial data (if available)
   * - In create mode: resets to default values
   *
   */
  const resetForm = useCallback(() => {
    // Clear any root errors
    form.clearErrors("root");

    if (
      (mode === "edit" || mode === "emit") &&
      initialData &&
      transformFromApi
    ) {
      const data = transformFromApi(initialData);
      form.reset(data);
    } else {
      form.reset(defaultValues);
    }
  }, [form, mode, initialData, transformFromApi, defaultValues]);

  return {
    resetForm,
  };
}
