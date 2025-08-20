import { useState, useEffect } from "react";
import { Producto, CrearProductoData } from "@/lib/api/productos";

// Tipo para errores de validación
export interface FieldErrors {
  [key: string]: string;
}

// Datos base del formulario
const baseFormData: CrearProductoData = {
  CKGrupoId: 0,
  CKDescripcion: "",
  CKReferencia: "",
  CKUnidadMedidaId: 0,
  CKPrecioPublico: 0,
  CKPrecioVenta1: 0,
  CKPrecioVenta2: 0,
  CKPorcenMargen: 0,
  CKPorcenMargenTopeDesc: 0,
  CKTopeDescuento: 0,
  CKIva: 0,
  CKExento: false,
};

export const useProductForm = (
  productoAEditar: Producto | null,
  isModalOpen: boolean
) => {
  const [formData, setFormData] = useState<CrearProductoData>(baseFormData);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Resetear formulario cuando cambia el producto a editar
  useEffect(() => {
    if (productoAEditar && isModalOpen) {
      setFormData({
        CKGrupoId: productoAEditar.CKGrupoId,
        CKDescripcion: productoAEditar.CKDescripcion,
        CKReferencia: productoAEditar.CKReferencia || "",
        CKUnidadMedidaId: productoAEditar.CKUnidadMedidaId,
        CKPrecioPublico: Number(productoAEditar.CKPrecioPublico),
        CKPrecioVenta1: Number(productoAEditar.CKPrecioVenta1),
        CKPrecioVenta2: Number(productoAEditar.CKPrecioVenta2),
        CKPorcenMargen: Number(productoAEditar.CKPorcenMargen),
        CKPorcenMargenTopeDesc: Number(productoAEditar.CKPorcenMargenTopeDesc),
        CKTopeDescuento: Number(productoAEditar.CKTopeDescuento),
        CKIva: Number(productoAEditar.CKIva),
        CKExento: productoAEditar.CKExento,
      });
    } else {
      setFormData(baseFormData);
    }
    setFieldErrors({});
  }, [productoAEditar, isModalOpen]);

  // Función para actualizar un campo específico
  const handleFieldChange = (field: keyof CrearProductoData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));

    // Si se marca como exento, automáticamente poner IVA en 0
    if (field === "CKExento" && value === true) {
      setFormData((prev) => ({ ...prev, [field]: value, CKIva: 0 }));
    }

    // Lógica de exclusión mutua entre campos de descuento
    if (field === "CKPorcenMargenTopeDesc" && value > 0) {
      // Si se llena el porcentaje de descuento, poner el límite de descuento en 0
      setFormData((prev) => ({ ...prev, [field]: value, CKTopeDescuento: 0 }));
    } else if (field === "CKTopeDescuento" && value > 0) {
      // Si se llena el límite de descuento, poner el porcentaje de descuento en 0
      setFormData((prev) => ({
        ...prev,
        [field]: value,
        CKPorcenMargenTopeDesc: 0,
      }));
    }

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
    field: keyof CrearProductoData,
    value: any
  ): string | null => {
    switch (field) {
      case "CKGrupoId":
        if (!value || value === 0) return "Group is required";
        break;
      case "CKDescripcion":
        if (!value.trim()) return "Description is required";
        if (value.length > 40) return "Description cannot exceed 40 characters";
        break;
      case "CKReferencia":
        if (value && value.length > 20)
          return "Reference cannot exceed 20 characters";
        break;
      case "CKUnidadMedidaId":
        if (!value || value === 0) return "Unit is required";
        break;
      case "CKPrecioPublico":
        if (value < 0) return "Public price cannot be negative";
        break;
      case "CKPrecioVenta1":
        if (value < 0) return "Sale price 1 cannot be negative";
        break;
      case "CKPrecioVenta2":
        if (value < 0) return "Sale price 2 cannot be negative";
        break;
      case "CKPorcenMargen":
        if (value < 0 || value > 100)
          return "Margin percentage must be between 0 and 100";
        break;
      case "CKPorcenMargenTopeDesc":
        if (value < 0 || value > 100)
          return "Margin discount percentage must be between 0 and 100";
        break;
      case "CKTopeDescuento":
        if (value < 0) return "Discount limit must be greater or equal to 0";
        break;
      case "CKIva":
        if (value < 0 || value > 100) return "VAT must be between 0 and 100";
        break;
    }
    return null;
  };

  // Función para validar todo el formulario
  const validateForm = (): boolean => {
    const errors: FieldErrors = {};
    let isValid = true;

    Object.keys(formData).forEach((field) => {
      const error = validateField(
        field as keyof CrearProductoData,
        formData[field as keyof CrearProductoData]
      );
      if (error) {
        errors[field] = error;
        isValid = false;
      }
    });

    setFieldErrors(errors);
    return isValid;
  };

  // Función para parsear errores de la API
  const parseApiErrors = (error: any): void => {
    if (
      error?.message &&
      typeof error.message === "object" &&
      error.message.details
    ) {
      const validationErrors: FieldErrors = {};
      error.message.details.forEach((detail: any) => {
        if (detail.path && detail.message) {
          validationErrors[detail.path[0]] = detail.message;
        }
      });
      setFieldErrors(validationErrors);
    } else {
      // Error general
      setFieldErrors({ general: error?.message || "Unknown error" });
    }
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
