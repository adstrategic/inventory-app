"use client";

import { useToast } from "@/hooks/use-toast";

interface DeleteErrorHandlerOptions {
  entityName: string; // Nombre de la entidad (ej: "grupo", "producto", "proveedor")
  entityNamePlural?: string; // Nombre plural (ej: "grupos", "productos")
  customErrorMessage?: string; // Mensaje personalizado
}

export const useDeleteErrorHandler = (options: DeleteErrorHandlerOptions) => {
  const { toast } = useToast();
  const {
    entityName,
    entityNamePlural = `${entityName}s`,
    customErrorMessage,
  } = options;

  const handleDeleteError = (error: any) => {
    let errorMessage = customErrorMessage;

    // Si no hay mensaje personalizado, intentar extraer el mensaje del error
    if (!errorMessage) {
      if (error?.message) {
        // Si el error tiene un mensaje específico del backend
        errorMessage = error.message;
      } else if (error?.response?.data?.message) {
        // Si el error viene de una respuesta HTTP
        errorMessage = error.response.data.message;
      } else {
        // Mensaje genérico
        errorMessage = `Could not delete ${entityName}. Verify that it has no related items.`;
      }
    }

    // Mostrar toast de error
    toast({
      variant: "destructive",
      title: `Error deleting ${entityName}`,
      description: errorMessage,
    });
  };

  const handleDeleteSuccess = (entityDescription?: string) => {
    const description = entityDescription
      ? `"${entityDescription}" has been deleted successfully.`
      : `${entityName} has been deleted successfully.`;

    toast({
      title: `${
        entityName.charAt(0).toUpperCase() + entityName.slice(1)
      } deleted`,
      description: description,
    });
  };

  return {
    handleDeleteError,
    handleDeleteSuccess,
  };
};
