import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createDispatchOrderHeaderSchema,
  type UpdateDispatchOrderData,
  type CreateDispatchOrderHeaderData,
  type DispatchOrderFormData,
} from "../../schemas/dispatch-order-schema";
import type {
  DispatchOrder,
  ServerDispatchOrderItem,
} from "../../types/server-types";
import { useDirtyFields } from "@/lib/hooks/useDirtyFields";
import { useFormReset } from "@/lib/hooks/useFormReset";
import { parsearFechaSinZonaHoraria } from "@/lib/utils";
import { combineDateWithCurrentTimeUTC } from "@/lib/dateUtils";

/**
 * Single server -> form mapping for an item. It MUST be the only one: the form's base
 * values (`values`) and the field-array sync both use it, otherwise the two shapes
 * differ (e.g. DOUReservado vs DOUReservar) and React Hook Form reports phantom changes.
 */
export function mapServerItemToFormItem(item: ServerDispatchOrderItem) {
  return {
    DOUId: item.DOUId,
    DOUInvcaruniId: item.DOUInvcaruniId,
    DOUCantidad: Number(item.DOUCantidad),
    DOUVrUnitario: Number(item.DOUVrUnitario),
    DOUDescuento: Number(item.DOUDescuento),
    DOUTieneImpuesto: item.DOUTieneImpuesto,
    DOUPallets: item.DOUPallets != null ? Number(item.DOUPallets) : null,
    DOUDispatchAsInvcaruniId: item.DOUDispatchAsInvcaruniId ?? null,
    DOULote: item.DOULote,
    DOUNroDocumento: item.DOUNroDocumento,
    DOUReservar: item.DOUReservado, // server DOUReservado -> form DOUReservar
  };
}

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
    DOGTipo: 1,
    DOGZona: 0,
    DOGTelefono1: "",
    DOGTelefono2: null,
    DOGCorreo1: "",
    DOGCorreo2: null,
    DOGDireccionEntrega: "",
    DOGPickup: "",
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
      DOGTipo: apiData.DOGTipo,
      DOGZona: apiData.DOGZona,
      DOGTelefono1: apiData.DOGTelefono1,
      DOGTelefono2: apiData.DOGTelefono2 || null,
      DOGCorreo1: apiData.DOGCorreo1,
      DOGCorreo2: apiData.DOGCorreo2 || null,
      DOGDireccionEntrega: apiData.DOGDireccionEntrega,
      DOGPickup: apiData.DOGPickup ?? "",
      DOGCiudadId: apiData.DOGCiudadId,
      DOGFechaCreado: parsearFechaSinZonaHoraria(apiData.DOGFechaCreado),
      DOGCondicion1: apiData.DOGCondicion1 || "",
      DOGCondicion2: apiData.DOGCondicion2 || "",
      DOGCondicion3: apiData.DOGCondicion3 || "",
      // DOGModoSalida: apiData.DOGModoSalida ?? "AUTOMATICO",
      dispatchOrderU: (apiData.dispatchOrderU || []).map(
        mapServerItemToFormItem,
      ),
    };
  };

  // Initialize form with dynamic values (not defaultValues)
  // Uses createDispatchOrderHeaderSchema which only validates header fields
  // Items are NOT validated on form submit - they are validated individually when saved
  const form = useForm<DispatchOrderFormData>({
    resolver: zodResolver(createDispatchOrderHeaderSchema),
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
   * IMPORTANT:
   * - CREATE mode: Returns ALL header fields (required for creation)
   * - EDIT/EMIT mode: Returns only dirty (modified) header fields (for updates)
   * - Items are always excluded - they are managed separately via real-time API calls
   */
  const processFormData = (
    data: DispatchOrderFormData,
  ): UpdateDispatchOrderData | CreateDispatchOrderHeaderData => {
    let headerData: Partial<DispatchOrderFormData>;

    if (mode === "create") {
      // In CREATE mode, we need ALL required fields, not just dirty ones
      // Extract all header fields from form data
      const { dispatchOrderU, ...allHeaderFields } = data;
      headerData = {
        ...allHeaderFields,
        DOGFechaCreado: combineDateWithCurrentTimeUTC(
          allHeaderFields.DOGFechaCreado,
        ),
      };
    } else {
      // In EDIT/EMIT mode, only send dirty (modified) fields
      headerData = getDirtyValues(data) as Partial<DispatchOrderFormData>;

      if ("DOGFechaCreado" in headerData && headerData.DOGFechaCreado) {
        headerData.DOGFechaCreado = combineDateWithCurrentTimeUTC(
          headerData.DOGFechaCreado,
        );
      }

      // Remove items if they somehow got included
      if ("dispatchOrderU" in headerData) {
        delete headerData.dispatchOrderU;
      }
    }

    // Type assertion: In CREATE mode, all required fields are present
    // In EDIT/EMIT mode, it's a partial update
    return headerData as
      | UpdateDispatchOrderData
      | CreateDispatchOrderHeaderData;
  };

  // Computed states
  // Items are persisted in real time (server is their source of truth), so they must
  // never count as "unsaved changes". Only header fields can be dirty.
  const dirtyFields = form.formState.dirtyFields;
  const isDirty = Object.keys(dirtyFields).some(
    (key) => key !== "dispatchOrderU",
  );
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
