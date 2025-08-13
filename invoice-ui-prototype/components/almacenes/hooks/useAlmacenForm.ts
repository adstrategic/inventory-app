import { useState, useEffect } from "react";
import { Almacen, CrearAlmacenData } from "@/lib/api/almacenes";
import { useValidation } from "@/hooks/useValidation";

// Tipo para errores de validación
export interface FieldErrors {
  [key: string]: string;
}

// Datos base del formulario
const baseFormData: CrearAlmacenData = {
  ALCiudadId: 0,
  ALNombre: "",
  ALResponsable: "",
  ALDireccion: "",
  ALTelefono: "",
  ALCuentaContable: "",
};

export const useAlmacenForm = (
  almacenAEditar: Almacen | null,
  isModalOpen: boolean
) => {
  const [formData, setFormData] = useState<CrearAlmacenData>(baseFormData);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { parseApiErrorsGeneric, validateFormGeneric } = useValidation();

  // Resetear formulario cuando cambia el almacén a editar
  useEffect(() => {
    if (almacenAEditar && isModalOpen) {
      setFormData({
        ALCiudadId: almacenAEditar.ALCiudadId,
        ALNombre: almacenAEditar.ALNombre,
        ALResponsable: almacenAEditar.ALResponsable,
        ALDireccion: almacenAEditar.ALDireccion,
        ALTelefono: almacenAEditar.ALTelefono,
        ALCuentaContable: almacenAEditar.ALCuentaContable,
      });
    } else {
      setFormData(baseFormData);
    }
    setFieldErrors({});
  }, [almacenAEditar, isModalOpen]);

  // Función para actualizar un campo específico
  const handleFieldChange = (field: keyof CrearAlmacenData, value: any) => {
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
    field: keyof CrearAlmacenData,
    value: any
  ): string | null => {
    switch (field) {
      case "ALCiudadId":
        if (!value || value <= 0) return "City is required and must be valid";
        break;
      case "ALNombre":
        if (!value.trim()) return "Name is required";
        if (value.length > 20) return "Name cannot exceed 20 characters";
        break;
      case "ALResponsable":
        if (!value.trim()) return "Responsible person is required";
        if (value.length > 20)
          return "Responsible person cannot exceed 20 characters";
        break;
      case "ALDireccion":
        if (!value.trim()) return "Address is required";
        if (value.length > 20) return "Address cannot exceed 20 characters";
        break;
      case "ALTelefono":
        if (value && value.length > 14)
          return "Phone number cannot exceed 6 characters";
        break;
      case "ALCuentaContable":
        if (value && value.length > 10)
          return "Account number cannot exceed 10 characters";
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
