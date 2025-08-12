import { Prisma } from "@prisma/client";

export interface PrismaErrorInfo {
  isForeignKeyViolation: boolean;
  isUniqueConstraintViolation: boolean;
  isRecordNotFound: boolean;
  message: string;
  entityName?: string;
  relatedEntity?: string;
}

export function handlePrismaError(error: any): PrismaErrorInfo {
  console.log(error);
  // Si es un error de Prisma
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case "P2003":
        // Foreign key constraint violation
        return {
          isForeignKeyViolation: true,
          isUniqueConstraintViolation: false,
          isRecordNotFound: false,
          message:
            "No se puede eliminar porque está siendo utilizado por otro elemento registrado.",
        };

      case "P2002":
        // Unique constraint violation
        return {
          isForeignKeyViolation: false,
          isUniqueConstraintViolation: true,
          isRecordNotFound: false,
          message: "Ya existe un elemento con estos datos únicos.",
        };

      case "P2025":
        // Record not found
        return {
          isForeignKeyViolation: false,
          isUniqueConstraintViolation: false,
          isRecordNotFound: true,
          message: "El elemento no fue encontrado.",
        };

      default:
        return {
          isForeignKeyViolation: false,
          isUniqueConstraintViolation: false,
          isRecordNotFound: false,
          message: "Error en la base de datos.",
        };
    }
  }

  // Si es un error personalizado que ya tiene mensaje
  if (error.message) {
    return {
      isForeignKeyViolation: false,
      isUniqueConstraintViolation: false,
      isRecordNotFound: false,
      message: error.message,
    };
  }

  // Error genérico
  return {
    isForeignKeyViolation: false,
    isUniqueConstraintViolation: false,
    isRecordNotFound: false,
    message: "Error inesperado en la base de datos.",
  };
}
