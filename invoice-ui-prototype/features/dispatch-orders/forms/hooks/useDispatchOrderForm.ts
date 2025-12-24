import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  submitDispatchOrderSchema,
  dispatchOrderItemSchema,
  type CreateDispatchOrderData,
  type UpdateDispatchOrderData,
  type SubmitDispatchOrderData,
  type DispatchOrderItem,
} from "../../schemas/dispatch-order-schema";
import type { DispatchOrder } from "../../types/server-types";
import { useDirtyFields } from "@/lib/hooks/useDirtyFields";
import { useFormReset } from "@/lib/hooks/useFormReset";
import { parsearFechaSinZonaHoraria } from "@/lib/utils";

interface UseDispatchOrderFormProps {
  initialData?: DispatchOrder;
  mode: "create" | "edit" | "emit";
  isLoading?: boolean;
}

/**
 * Custom hook that encapsulates all dispatch order form logic including:
 * - Form initialization with react-hook-form
 * - Schema validation with Zod
 * - Data transformation (API → Form, Form → API)
 * - Error handling and display
 * - Form state management
 *
 * This hook follows the same pattern as useClientForm for consistency.
 *
 * @example
 * ```tsx
 * const {
 *   form,
 *   processFormData,
 *   handleFormError,
 *   scrollToField,
 *   isDirty,
 *   isValid,
 * } = useDispatchOrderForm({
 *   initialData: dispatchOrder,
 *   mode: "edit",
 *   isLoading: false,
 * });
 * ```
 */
// Form data type includes items for useFieldArray, but validation only checks header
// Items in dispatchOrderU are "pending" items that haven't been saved to DB yet
// Saved items come from React Query (currentDispatchOrder.dispatchOrderU)
export type DispatchOrderFormData = SubmitDispatchOrderData & {
  dispatchOrderU: DispatchOrderItem[];
};

export function useDispatchOrderForm({
  initialData,
  mode,
  isLoading = false,
}: UseDispatchOrderFormProps) {
  // Default values for form - using server field names
  // Items are included for useFieldArray but NOT validated on submit
  const defaultValues: DispatchOrderFormData = {
    DOGClienteId: 0,
    DOGVendedorId: 0,
    DOGPurchaseOrder: null,
    DOGPago: "CONTADO",
    DOGTipo: 1,
    DOGZona: 0,
    DOGTelefono1: "",
    DOGTelefono2: null,
    DOGCorreo1: "",
    DOGCorreo2: null,
    DOGDireccionEntrega: "",
    DOGCiudadId: 0,
    DOGFechaCreado: new Date(),
    DOGCondicion1: "",
    DOGCondicion2: "",
    DOGCondicion3: "",
    // DOGModoSalida: "AUTOMATICO",
    dispatchOrderU: [],
  };

  // Transform API data to form format (for editing)
  const transformFromApi = (apiData: DispatchOrder): DispatchOrderFormData => {
    return {
      DOGVendedorId: apiData.DOGVendedorId,
      DOGClienteId: apiData.DOGClienteId,
      DOGPurchaseOrder: apiData.DOGPurchaseOrder,
      DOGPago: apiData.DOGPago,
      DOGTipo: apiData.DOGTipo,
      DOGZona: apiData.DOGZona,
      DOGTelefono1: apiData.DOGTelefono1,
      DOGTelefono2: apiData.DOGTelefono2 || null,
      DOGCorreo1: apiData.DOGCorreo1,
      DOGCorreo2: apiData.DOGCorreo2 || null,
      DOGDireccionEntrega: apiData.DOGDireccionEntrega,
      DOGCiudadId: apiData.DOGCiudadId,
      DOGFechaCreado: parsearFechaSinZonaHoraria(apiData.DOGFechaCreado),
      DOGCondicion1: apiData.DOGCondicion1 || "",
      DOGCondicion2: apiData.DOGCondicion2 || "",
      DOGCondicion3: apiData.DOGCondicion3 || "",
      // DOGModoSalida: apiData.DOGModoSalida ?? "AUTOMATICO",
      dispatchOrderU: (apiData.dispatchOrderU || []).map((item) => ({
        DOUInvcaruniId: item.DOUInvcaruniId,
        DOUCantidad: Number(item.DOUCantidad),
        DOUVrUnitario: Number(item.DOUVrUnitario), // Use unit price from response
        DOUDescuento: Number(item.DOUDescuento),
        DOUTieneImpuesto: item.DOUTieneImpuesto, // Already boolean in server response
        DOULote: item.DOULote, // Include DOULote if present in API response
        DOUReservar: item.DOUReservado, // Map DOUReservado from API to DOUReservar in form
      })),
    };
  };

  // Initialize form with dynamic values (not defaultValues)
  // Uses submitDispatchOrderSchema which only validates header fields
  // Items are NOT validated on form submit - they are validated individually when saved
  const form = useForm<DispatchOrderFormData>({
    resolver: zodResolver(submitDispatchOrderSchema),
    mode: "onSubmit", // Don't validate until submit
    reValidateMode: "onChange", // After submit, revalidate on every change
    criteriaMode: "all", // Show all errors for a field
    defaultValues,
    values: initialData ? transformFromApi(initialData) : undefined,
  });

  // Use dirty fields hook for extracting only changed fields
  const { getDirtyValues } = useDirtyFields(form);

  // Use shared reset hook
  const { resetForm } = useFormReset({
    form,
    mode,
    initialData,
    transformFromApi: transformFromApi,
    defaultValues,
  });

  /**
   * Process form data before sending to API
   * Handles data transformation and cleanup
   *
   * IMPORTANT: Only sends dirty (modified) header fields to backend
   * Items are managed separately via real-time API calls, not through form submit
   */
  const processFormData = (
    data: DispatchOrderFormData
  ): UpdateDispatchOrderData => {
    const dirtyValues = getDirtyValues(data) as Partial<DispatchOrderFormData>;

    // Always remove items from submit data - they are managed separately
    if ("dispatchOrderU" in dirtyValues) {
      delete dirtyValues.dispatchOrderU;
    }

    return dirtyValues as UpdateDispatchOrderData;
  };

  // Computed states
  const isDirty = form.formState.isDirty;
  const isValid = form.formState.isValid;
  const errors = form.formState.errors;

  return {
    form,
    processFormData,
    resetForm,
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
