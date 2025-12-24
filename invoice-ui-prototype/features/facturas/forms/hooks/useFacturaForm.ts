import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  submitFacturaSchema,
  facturaItemSchema,
  type CreateFacturaData,
  type UpdateFacturaData,
  type SubmitFacturaData,
  type FacturaItem,
} from "../../schemas/factura-schema";
import type { Factura } from "../../types/server-types";
import { useDirtyFields } from "@/lib/hooks/useDirtyFields";
import { useFormReset } from "@/lib/hooks/useFormReset";
import { parsearFechaSinZonaHoraria } from "@/lib/utils";

interface UseFacturaFormProps {
  initialData?: Factura;
  mode: "create" | "edit" | "emit";
  isLoading?: boolean;
}

/**
 * Hook personalizado que encapsula toda la lógica del formulario de factura incluyendo:
 * - Inicialización del formulario con react-hook-form
 * - Validación de schema con Zod
 * - Transformación de datos (API → Form, Form → API)
 * - Manejo y visualización de errores
 * - Gestión del estado del formulario
 */
// Tipo de datos del formulario incluye items para useFieldArray, pero la validación solo verifica header
// Items en facturau son items "pendientes" que aún no se han guardado en DB
// Items guardados vienen de React Query (currentFactura.facturau)
export type FacturaFormData = SubmitFacturaData & {
  facturau: FacturaItem[];
};

export function useFacturaForm({
  initialData,
  mode,
  isLoading = false,
}: UseFacturaFormProps) {
  // Valores por defecto del formulario - usando nombres de campos del servidor
  // Items se incluyen para useFieldArray pero NO se validan en submit
  const defaultValues: FacturaFormData = {
    FGClienteId: 0,
    FGVendedorId: 0,
    FGPurchaseOrder: null,
    FGPago: "CONTADO",
    FGTelefono1: "",
    FGTelefono2: null,
    FGCorreo1: "",
    FGCorreo2: null,
    FGDireccionEntrega: "",
    FGCiudadId: 0,
    FGFechaCreado: new Date(),
    FGFechaVencimiento: new Date(),
    FGCondicion1: "",
    FGCondicion2: "",
    FGCondicion3: "",
    facturau: [],
  };

  // Transformar datos de API a formato de formulario (para edición)
  const transformFromApi = (apiData: Factura): FacturaFormData => {
    return {
      FGVendedorId: apiData.FGVendedorId,
      FGClienteId: apiData.FGClienteId,
      FGPurchaseOrder: apiData.FGPurchaseOrder,
      FGPago: apiData.FGPago,
      FGTelefono1: apiData.FGTelefono1,
      FGTelefono2: apiData.FGTelefono2 || null,
      FGCorreo1: apiData.FGCorreo1,
      FGCorreo2: apiData.FGCorreo2 || null,
      FGDireccionEntrega: apiData.FGDireccionEntrega,
      FGCiudadId: apiData.FGCiudadId,
      FGFechaCreado: parsearFechaSinZonaHoraria(apiData.FGFechaCreado),
      FGFechaVencimiento: parsearFechaSinZonaHoraria(apiData.FGFechaVencimiento),
      FGCondicion1: apiData.FGCondicion1 || "",
      FGCondicion2: apiData.FGCondicion2 || "",
      FGCondicion3: apiData.FGCondicion3 || "",
      facturau: (apiData.facturau || []).map((item) => ({
        FUInvcaruniId: item.FUInvcaruniId,
        FUVrUnitario: Number(item.FUVrUnitario),
      })),
    };
  };

  // Inicializar formulario con valores dinámicos (no defaultValues)
  // Usa submitFacturaSchema que solo valida campos del header
  // Items NO se validan en submit del formulario - se validan individualmente al guardar
  const form = useForm<FacturaFormData>({
    resolver: zodResolver(submitFacturaSchema),
    mode: "onSubmit", // No validar hasta submit
    reValidateMode: "onChange", // Después de submit, revalidar en cada cambio
    criteriaMode: "all", // Mostrar todos los errores de un campo
    defaultValues,
    values: initialData ? transformFromApi(initialData) : undefined,
  });

  // Usar hook de campos sucios para extraer solo campos modificados
  const { getDirtyValues } = useDirtyFields(form);

  // Usar hook de reset compartido
  const { resetForm } = useFormReset({
    form,
    mode,
    initialData,
    transformFromApi: transformFromApi,
    defaultValues,
  });

  /**
   * Procesar datos del formulario antes de enviar a API
   * Maneja transformación de datos y limpieza
   *
   * IMPORTANTE: Solo envía campos del header modificados (dirty) al backend
   * Items se manejan por separado vía llamadas API en tiempo real, no a través de submit del formulario
   */
  const processFormData = (
    data: FacturaFormData
  ): UpdateFacturaData => {
    const dirtyValues = getDirtyValues(data) as Partial<FacturaFormData>;

    // Siempre remover items de datos de submit - se manejan por separado
    if ("facturau" in dirtyValues) {
      delete dirtyValues.facturau;
    }

    return dirtyValues as UpdateFacturaData;
  };

  // Estados computados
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
    // Exponer métodos del formulario para uso avanzado
    setValue: form.setValue,
    getValues: form.getValues,
    watch: form.watch,
    clearErrors: form.clearErrors,
    setError: form.setError,
  };
}









