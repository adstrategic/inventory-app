import { useState, useEffect } from "react";
import { Unidad, CrearUnidadData } from "@/lib/api/unidades";
import { useValidation } from "@/hooks/useValidation";

// Tipo para errores de validación
export interface FieldErrors {
  [key: string]: string;
}

// Datos base del formulario
const baseFormData: CrearUnidadData = {
  UMNombre: "",
  UMDescripcion: "",
};

export const useUnitForm = (
  unidadAEditar: Unidad | null,
  isModalOpen: boolean,
  defaultUnitName?: string
) => {
  const [formData, setFormData] = useState<CrearUnidadData>(baseFormData);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { parseApiErrorsGeneric, validateFormGeneric } = useValidation();

  // Resetear formulario cuando cambia la unidad a editar
  useEffect(() => {
    if (unidadAEditar && isModalOpen) {
      setFormData({
        UMNombre: unidadAEditar.UMNombre,
        UMDescripcion: unidadAEditar.UMDescripcion,
      });
    } else if (isModalOpen && defaultUnitName) {
      setFormData({
        UMNombre: defaultUnitName,
        UMDescripcion: "",
      });
    } else {
      setFormData(baseFormData);
    }
    setFieldErrors({});
  }, [unidadAEditar, isModalOpen, defaultUnitName]);

  // Función para actualizar un campo específico
  const handleFieldChange = (field: keyof CrearUnidadData, value: any) => {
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
    field: keyof CrearUnidadData,
    value: any
  ): string | null => {
    switch (field) {
      case "UMNombre":
        if (!value.trim()) return "Unit name is required";
        if (value.length > 10) return "Unit name cannot exceed 10 characters";
        break;
      case "UMDescripcion":
        if (!value.trim()) return "Description is required";
        if (value.length > 30) return "Description cannot exceed 30 characters";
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
