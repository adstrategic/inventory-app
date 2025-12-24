import { DefaultValues, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  type CreateSaldosFacturaHeaderData,
  type UpdateSaldosFacturaData,
  createSaldosFacturaHeaderSchema,
} from "../../schemas/saldos-factura-schema";
import type { Factura } from "../../types/server-types";
import { useDirtyFields } from "@/lib/hooks/useDirtyFields";
import { useFormReset } from "@/lib/hooks/useFormReset";
import { parsearFechaSinZonaHoraria } from "@/lib/utils";

interface UseSaldosFacturasFormProps {
  initialData?: Factura;
  mode: "create" | "edit" | "emit";
  isLoading?: boolean;
}

/**
 * Hook personalizado que encapsula toda la lógica del formulario del HEADER de factura:
 * - Inicialización del formulario con react-hook-form
 * - Validación de schema con Zod (solo header)
 * - Transformación de datos (API → Form, Form → API)
 * - Manejo y visualización de errores
 * - Gestión del estado del formulario
 *
 * NOTA: Items se manejan en un formulario separado (useSaldosFacturasItemsForm)
 */
// Tipo de datos del formulario - SOLO HEADER (sin items)
export type SaldosFacturasFormData = CreateSaldosFacturaHeaderData;

export function useSaldosFacturasForm({
  initialData,
  mode,
  isLoading = false,
}: UseSaldosFacturasFormProps) {
  // Valores por defecto del formulario - SOLO HEADER (sin items)
  const defaultValues: DefaultValues<SaldosFacturasFormData> = {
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
  };

  // Transformar datos de API a formato de formulario (para edición)
  // SOLO HEADER - items se manejan por separado
  const transformFromApi = (apiData: Factura): SaldosFacturasFormData => {
    return {
      FGVendedorId: apiData.FGVendedorId,
      FGNro: apiData.FGNro,
      FGClienteId: apiData.FGClienteId,
      FGPurchaseOrder: apiData.FGPurchaseOrder,
      FGPago: apiData.FGPago,
      FGValorTotal: apiData.FGValorTotalNeto,
      FGTelefono1: apiData.FGTelefono1,
      FGTelefono2: apiData.FGTelefono2 || null,
      FGCorreo1: apiData.FGCorreo1,
      FGCorreo2: apiData.FGCorreo2 || null,
      FGDireccionEntrega: apiData.FGDireccionEntrega,
      FGCiudadId: apiData.FGCiudadId,
      FGFechaCreado: parsearFechaSinZonaHoraria(apiData.FGFechaCreado),
      FGFechaVencimiento: parsearFechaSinZonaHoraria(
        apiData.FGFechaVencimiento
      ),
      FGCondicion1: apiData.FGCondicion1 || "",
      FGCondicion2: apiData.FGCondicion2 || "",
      FGCondicion3: apiData.FGCondicion3 || "",
    };
  };

  // Inicializar formulario con valores dinámicos (no defaultValues)
  // SOLO HEADER - items se manejan en formulario separado
  const form = useForm<CreateSaldosFacturaHeaderData>({
    resolver: zodResolver(createSaldosFacturaHeaderSchema),
    mode: "onSubmit", // No validar hasta submit
    reValidateMode: "onChange", // Después de submit, revalidar en cada cambio
    criteriaMode: "all", // Mostrar todos los errores de un campo
    defaultValues,
    values: initialData ? transformFromApi(initialData) : undefined,
  });

  // Usar hook de campos sucios para extraer solo campos modificados
  const { getDirtyValues } = useDirtyFields(form);

  // Usar hook de reset compartido
  const { resetForm } = useFormReset<CreateSaldosFacturaHeaderData>({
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
   * Items se manejan por separado en useSaldosFacturasItemsForm
   */
  const processFormData = (
    data: SaldosFacturasFormData
  ): UpdateSaldosFacturaData => {
    const dirtyValues = getDirtyValues(data) as Partial<SaldosFacturasFormData>;
    return dirtyValues as UpdateSaldosFacturaData;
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
