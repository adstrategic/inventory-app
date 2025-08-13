import { useState, useEffect } from "react";
import { TipoMovimiento, CrearTipoMovimientoData } from "@/lib/api/tmovkar";
import { useValidation } from "@/hooks/useValidation";

// Tipo para errores de validación
export interface FieldErrors {
  [key: string]: string;
}

// Datos base del formulario
const baseFormData: CrearTipoMovimientoData = {
  TDescripcion: "",
  TAbreviatura: "",
  TAfecta: true,
  TPedido: false,
  TFactura: false,
  TProv: false,
};

export const useMovementTypeForm = (
  tipoMovimientoAEditar: TipoMovimiento | null,
  isModalOpen: boolean
) => {
  const [formData, setFormData] =
    useState<CrearTipoMovimientoData>(baseFormData);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { parseApiErrorsGeneric, validateFormGeneric } = useValidation();

  // Resetear formulario cuando cambia el tipo de movimiento a editar
  useEffect(() => {
    if (tipoMovimientoAEditar && isModalOpen) {
      setFormData({
        TDescripcion: tipoMovimientoAEditar.TDescripcion,
        TAbreviatura: tipoMovimientoAEditar.TAbreviatura,
        TAfecta: tipoMovimientoAEditar.TAfecta,
        TPedido: tipoMovimientoAEditar.TPedido,
        TFactura: tipoMovimientoAEditar.TFactura,
        TProv: tipoMovimientoAEditar.TProv,
      });
    } else {
      setFormData(baseFormData);
    }
    setFieldErrors({});
  }, [tipoMovimientoAEditar, isModalOpen]);

  // Función para actualizar un campo específico
  const handleFieldChange = (
    field: keyof CrearTipoMovimientoData,
    value: any
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Limpiar error del campo cuando el usuario empieza a escribir
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  // Función para resetear el formulario
  const resetForm = () => {
    setFormData(baseFormData);
    setFieldErrors({});
    setIsSubmitting(false);
  };

  // Función para validar un campo específico
  const validateField = (
    field: keyof CrearTipoMovimientoData,
    value: any
  ): string | null => {
    switch (field) {
      case "TDescripcion":
        if (!value.trim()) return "Description is required";
        if (value.length > 50) return "Description cannot exceed 50 characters";
        break;
      case "TAbreviatura":
        if (!value.trim()) return "Abbreviation is required";
        if (value.length > 10)
          return "Abbreviation cannot exceed 10 characters";
        break;
      case "TAfecta":
        // Boolean field, no validation needed
        break;
      case "TPedido":
        // Boolean field, no validation needed
        break;
      case "TFactura":
        // Boolean field, no validation needed
        break;
      case "TProv":
        // Boolean field, no validation needed
        break;
    }
    return null;
  };

  // Función para validar todo el formulario usando la función genérica
  const validateForm = (): boolean => {
    const { isValid, errors } = validateFormGeneric(formData, validateField);
    setFieldErrors(errors);
    return isValid;
  };

  // Función para parsear errores de la API usando la función genérica
  const parseApiErrors = (error: any): void => {
    const errors = parseApiErrorsGeneric(error);
    setFieldErrors(errors);
  };

  return {
    formData,
    fieldErrors,
    isSubmitting,
    setIsSubmitting,
    handleFieldChange,
    resetForm,
    validateField,
    validateForm,
    parseApiErrors,
  };
};
