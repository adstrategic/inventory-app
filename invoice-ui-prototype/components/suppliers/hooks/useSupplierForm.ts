import { useState, useEffect } from "react";
import { CrearProveedorData, Proveedor } from "@/lib/api/proveedores";
import { useValidation } from "@/hooks/useValidation";
import { isValidPhoneNumber } from "react-phone-number-input";

// Tipo para los datos del formulario
export interface SupplierFormData {
  MPDescripcion: string;
  MPResponsable: string;
  MPDireccion: string;
  MPCiudadId: number;
  MPTelefono: string;
  MPCorreo: string;
  MPNro: string;
  MPRetencion: string;
}

// Tipo para errores de validación
export interface FieldErrors {
  [key: string]: string;
}

// Datos base del formulario
const baseFormData: CrearProveedorData = {
  MPDescripcion: "",
  MPResponsable: "",
  MPDireccion: "",
  MPCiudadId: 0,
  MPTelefono: "",
  MPCorreo: "",
  MPNro: "",
  MPRetencion: "NO",
};

export const useSupplierForm = (
  proveedorAEditar: Proveedor | null,
  isModalOpen: boolean
) => {
  const [formData, setFormData] = useState<CrearProveedorData>(baseFormData);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { parseApiErrorsGeneric, validateFormGeneric } = useValidation();

  // Resetear formulario cuando cambia el proveedor a editar
  useEffect(() => {
    if (proveedorAEditar && isModalOpen) {
      setFormData({
        MPDescripcion: proveedorAEditar.MPDescripcion || "",
        MPResponsable: proveedorAEditar.MPResponsable || "",
        MPDireccion: proveedorAEditar.MPDireccion || "",
        MPCiudadId: proveedorAEditar.ciudad.id,
        MPTelefono: proveedorAEditar.MPTelefono || "",
        MPCorreo: proveedorAEditar.MPCorreo || "",
        MPNro: proveedorAEditar.MPNro || "",
        MPRetencion: proveedorAEditar.MPRetencion || "NO",
      });
    } else {
      setFormData(baseFormData);
    }
    setFieldErrors({});
  }, [proveedorAEditar, isModalOpen]);

  // Función para actualizar un campo específico
  const handleFieldChange = (field: keyof SupplierFormData, value: any) => {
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
    field: keyof SupplierFormData,
    value: any
  ): string | null => {
    switch (field) {
      case "MPDescripcion":
        if (!value.trim()) return "La descripción es requerida";
        if (value.length > 40)
          return "La descripción no puede exceder 40 caracteres";
        break;
      case "MPResponsable":
        if (!value.trim()) return "El responsable es requerido";
        if (value.length > 30)
          return "El responsable no puede exceder 30 caracteres";
        break;
      case "MPDireccion":
        if (!value.trim()) return "La dirección es requerida";
        if (value.length > 50)
          return "La dirección no puede exceder 50 caracteres";
        break;
      case "MPCiudadId":
        if (!value || value === 0) return "Debe seleccionar una ciudad";
        break;
      case "MPTelefono":
        if (!value.trim()) return "El teléfono es requerido";
        if (!isValidPhoneNumber(value)) return "Formato de teléfono inválido";
        break;
      case "MPCorreo":
        if (!value.trim()) return "El correo es requerido";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          return "Formato de correo inválido";
        break;
      case "MPNro":
        if (!value.trim()) return "El número de proveedor es requerido";
        if (!/^\d+$/.test(value)) return "Debe ser un número";
        if (value.length < 6 || value.length > 13)
          return "Debe tener entre 6 y 13 dígitos";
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
