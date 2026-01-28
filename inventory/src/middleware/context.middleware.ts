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
 * Este middleware debe ejecutarse después de keycloak.protect() y requireOrganization
 * Now extracts from req.kauth.grant.access_token.content
 */
export const extractContext = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Extract from keycloak token structure
    const token = req.kauth?.grant?.access_token;
    if (!token) {
      return res.status(401).json({
        error: "Token no encontrado en el contexto de la petición",
        code: "MISSING_TOKEN",
      });
    }

    const tokenContent = token.content;

    // Extraer organizacionId de manera consistente
    // Try from token content first, then fallback to req.organizationId (for backward compatibility)
    const organizacionIdRaw = tokenContent.organizationId || req.organizationId;
    const organizacionId = organizacionIdRaw
      ? (Object.values(organizacionIdRaw)[0] as { id: string })?.id ||
        (typeof organizacionIdRaw === "string" ? organizacionIdRaw : null)
      : null;

    // Extraer usuario de manera consistente
    // Use token content email, fallback to req.user.email
    const usuarioRaw = tokenContent;
    const usuario = tokenContent.email || req.user?.email || null;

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
