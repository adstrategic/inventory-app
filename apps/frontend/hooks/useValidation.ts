// Tipo para errores de validación
export interface FieldErrors {
  [key: string]: string;
}

export const useValidation = () => {
  // Función genérica para parsear errores de la API
  const parseApiErrorsGeneric = (error: any): FieldErrors => {
    const errors: FieldErrors = {};

    if (
      error?.message &&
      typeof error.message === "object" &&
      error.message.details
    ) {
      error.message.details.forEach((detail: any) => {
        if (detail.path && detail.message) {
          errors[detail.path[0]] = detail.message;
        }
      });
    } else {
      // Error general
      errors.general = error?.message || "Error desconocido";
    }

    return errors;
  };

  // Función genérica para validar formulario completo
  const validateFormGeneric = <T extends Record<string, any>>(
    formData: T,
    validateField: (field: keyof T, value: any) => string | null
  ): { isValid: boolean; errors: FieldErrors } => {
    const errors: FieldErrors = {};
    let isValid = true;

    Object.keys(formData).forEach((field) => {
      const error = validateField(field as keyof T, formData[field as keyof T]);
      if (error) {
        errors[field] = error;
        isValid = false;
      }
    });

    return { isValid, errors };
  };

  return {
    parseApiErrorsGeneric,
    validateFormGeneric,
  };
};
