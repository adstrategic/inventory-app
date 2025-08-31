import { useState, useEffect } from "react";
import { CrearProveedorData, Proveedor } from "@/lib/api/proveedores";
import { useValidation } from "@/hooks/useValidation";
import { isValidPhoneNumber } from "react-phone-number-input";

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
  MPTelefono1: "",
  MPTelefono2: "", // Mantener como cadena vacía para inputs controlados
  MPCorreo1: "",
  MPCorreo2: "", // Mantener como cadena vacía para inputs controlados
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
        MPTelefono1: proveedorAEditar.MPTelefono1 || "",
        MPTelefono2: proveedorAEditar.MPTelefono2 || "",
        MPCorreo1: proveedorAEditar.MPCorreo1 || "",
        MPCorreo2: proveedorAEditar.MPCorreo2 || "",
        MPNro: proveedorAEditar.MPNro || "",
        MPRetencion: proveedorAEditar.MPRetencion || "NO",
      });
    } else {
      setFormData(baseFormData);
    }
    setFieldErrors({});
  }, [proveedorAEditar, isModalOpen]);

  // Función para actualizar un campo específico
  const handleFieldChange = (field: keyof CrearProveedorData, value: any) => {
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
    field: keyof CrearProveedorData,
    value: any
  ): string | null => {
    switch (field) {
      case "MPDescripcion":
        if (!value.trim()) return "Description is required";
        if (value.length > 40) return "Description cannot exceed 40 characters";
        break;
      case "MPResponsable":
        if (!value.trim()) return "Responsible is required";
        if (value.length > 30) return "Responsible cannot exceed 30 characters";
        break;
      case "MPDireccion":
        if (!value.trim()) return "Address is required";
        if (value.length > 50) return "Address cannot exceed 50 characters";
        break;
      case "MPCiudadId":
        if (!value || value === 0) return "Must select a city";
        break;
      case "MPTelefono1":
        if (!value.trim()) return "Phone is required";
        if (!isValidPhoneNumber(value)) return "Phone number is invalid";
        break;
      case "MPTelefono2":
        if (value && value.length > 0 && !isValidPhoneNumber(value))
          return "Phone number is invalid";
        break;
      case "MPCorreo1":
        if (!value.trim()) return "Email is required";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          return "Email is invalid";
        break;
      case "MPCorreo2":
        if (
          value &&
          value.length > 0 &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
        )
          return "Email is invalid";
        break;
      case "MPNro":
        if (!value.trim()) return "Supplier number is required";
        if (!/^\d+$/.test(value)) return "Must be a number";
        if (value.length < 6 || value.length > 13)
          return "Must have between 6 and 13 digits";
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
