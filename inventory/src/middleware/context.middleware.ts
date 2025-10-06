// src/middleware/context.middleware.ts
import { Request, Response, NextFunction } from "express";

// Extender Request para incluir propiedades estandarizadas
declare global {
  namespace Express {
    interface Request {
      user?: any;
      organizationId?: any;
      modules?: string[];
      // Propiedades estandarizadas
      context?: {
        organizacionId: string;
        usuario: string;
        organizacionIdRaw: any;
        usuarioRaw: any;
      };
    }
  }
}

/**
 * Middleware para extraer y estandarizar organizacionId y usuario del request
 * Este middleware debe ejecutarse después de authenticate y requireOrganization
 */
export const extractContext = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Extraer organizacionId de manera consistente
    const organizacionIdRaw = req.organizationId;
    const organizacionId = organizacionIdRaw
      ? (Object.values(organizacionIdRaw)[0] as { id: string }).id
      : null;

    // Extraer usuario de manera consistente
    const usuarioRaw = req.user;
    const usuario = usuarioRaw?.email || null;

    // Validar que ambos datos estén presentes
    if (!organizacionId) {
      return res.status(400).json({
        error: "Organización no encontrada en el contexto de la petición",
        code: "MISSING_ORGANIZATION",
      });
    }

    if (!usuario) {
      return res.status(400).json({
        error: "Usuario no encontrado en el contexto de la petición",
        code: "MISSING_USER",
      });
    }

    // Añadir contexto estandarizado al request
    req.context = {
      organizacionId,
      usuario,
      organizacionIdRaw,
      usuarioRaw,
    };

    next();
  } catch (error) {
    console.error("Error extrayendo contexto:", error);
    res.status(500).json({
      error: "Error interno del servidor al procesar el contexto",
      code: "CONTEXT_EXTRACTION_ERROR",
    });
  }
};

/**
 * Middleware opcional para extraer solo organizacionId (para casos donde no se requiere usuario)
 */
export const extractOrganizationOnly = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const organizacionIdRaw = req.organizationId;
    const organizacionId = organizacionIdRaw
      ? (Object.values(organizacionIdRaw)[0] as { id: string }).id
      : null;

    if (!organizacionId) {
      return res.status(400).json({
        error: "Organización no encontrada en el contexto de la petición",
        code: "MISSING_ORGANIZATION",
      });
    }

    req.context = {
      organizacionId,
      usuario: req.user?.email || "",
      organizacionIdRaw,
      usuarioRaw: req.user,
    };

    next();
  } catch (error) {
    console.error("Error extrayendo organización:", error);
    res.status(500).json({
      error: "Error interno del servidor al procesar la organización",
      code: "ORGANIZATION_EXTRACTION_ERROR",
    });
  }
};

/**
 * Función helper para obtener organizacionId del contexto
 * @param req - Request object
 * @returns string - organizacionId
 */
export const getOrganizacionId = (req: Request): string => {
  if (!req.context?.organizacionId) {
    throw new Error("Organización no encontrada en el contexto");
  }
  return req.context.organizacionId;
};

/**
 * Función helper para obtener usuario del contexto
 * @param req - Request object
 * @returns string - usuario email
 */
export const getUsuario = (req: Request): string => {
  if (!req.context?.usuario) {
    throw new Error("Usuario no encontrado en el contexto");
  }
  return req.context.usuario;
};

/**
 * Función helper para obtener ambos del contexto
 * @param req - Request object
 * @returns object - { organizacionId, usuario }
 */
export const getContext = (
  req: Request<any, any, any, any>
): { organizacionId: string; usuario: string } => {
  if (!req.context?.organizacionId || !req.context?.usuario) {
    throw new Error("Contexto incompleto: faltan organización o usuario");
  }
  return {
    organizacionId: req.context.organizacionId,
    usuario: req.context.usuario,
  };
};

/**
 * Función helper para obtener solo organizacionId (para casos donde no se requiere usuario)
 * @param req - Request object
 * @returns string - organizacionId
 */
export const getOrganizacionIdOnly = (
  req: Request<any, any, any, any>
): string => {
  if (!req.context?.organizacionId) {
    throw new Error("Organización no encontrada en el contexto");
  }
  return req.context.organizacionId;
};
