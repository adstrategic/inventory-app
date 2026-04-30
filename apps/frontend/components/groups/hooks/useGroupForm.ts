import { useState, useEffect } from "react";
import { Grupo, CrearGrupoData } from "@/lib/api/groups";
import { useValidation } from "@/hooks/useValidation";
import { useSiguienteNumeroGrupo } from "./useGroups";

// Tipo para errores de validación
export interface FieldErrors {
  [key: string]: string;
}

// Datos base del formulario
const baseFormData: CrearGrupoData = {
  GNro: 0,
  GDescripcion: "",
};

export const useGroupForm = (
  grupoAEditar: Grupo | null,
  isModalOpen: boolean
) => {
  const [formData, setFormData] = useState<CrearGrupoData>(baseFormData);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { parseApiErrorsGeneric, validateFormGeneric } = useValidation();

  // Obtener el siguiente número disponible
  const { data: siguienteNumeroData, isLoading: isLoadingSiguienteNumero } =
    useSiguienteNumeroGrupo();

  // Resetear formulario cuando cambia el grupo a editar
  useEffect(() => {
    if (grupoAEditar && isModalOpen) {
      setFormData({
        GNro: grupoAEditar.GNro,
        GDescripcion: grupoAEditar.GDescripcion,
      });
    } else if (!grupoAEditar && isModalOpen && siguienteNumeroData) {
      // Si es un nuevo grupo, usar el siguiente número disponible
      setFormData({
        GNro: siguienteNumeroData.siguienteNumero,
        GDescripcion: "",
      });
    } else {
      setFormData(baseFormData);
    }
    setFieldErrors({});
  }, [grupoAEditar, isModalOpen, siguienteNumeroData]);

  // Función para actualizar un campo específico
  const handleFieldChange = (field: keyof CrearGrupoData, value: any) => {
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
    field: keyof CrearGrupoData,
    value: any
  ): string | null => {
    switch (field) {
      case "GNro":
        if (!value || value <= 0)
          return "Group number is required and must be greater than 0";
        if (!Number.isInteger(Number(value)))
          return "Group number must be a whole number";
        break;
      case "GDescripcion":
        if (!value.trim()) return "Description is required";
        if (value.length > 50) return "Description cannot exceed 50 characters";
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
    isLoadingSiguienteNumero,
  };
};
