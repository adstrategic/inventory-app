// src/middleware/context.middleware.ts
import type { Request, Response, NextFunction } from "express";

// Extender Request para incluir propiedades estandarizadas
declare global {
  namespace Express {
    interface Request {
      user?: any;
      organizationId?: any;
      modules?: string[];
      // Propiedades estandarizadas
      context?: {
        organizationId: string;
        usuario: string;
        organizationIdRaw: any;
        usuarioRaw: any;
      };
    }
  }
}

/**
 * Middleware para extraer y estandarizar organizationId y usuario del request
 * Este middleware debe ejecutarse después de keycloak.protect() y requireOrganization
 * Now extracts from req.kauth.grant.access_token.content
 */
export const extractContext = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Better Auth path (session-based)
    const activeOrgId = req.auth?.session?.activeOrganizationId ?? null;
    const authUser = req.auth?.user ?? null;
    const usuarioFromAuth = authUser?.email ?? null;

    if (activeOrgId && usuarioFromAuth) {
      req.context = {
        organizationId: activeOrgId,
        usuario: usuarioFromAuth,
        organizationIdRaw: activeOrgId,
        usuarioRaw: authUser,
      };
      next();
      return;
    }
  } catch (error) {
    console.error("Error extrayendo contexto:", error);
    res.status(500).json({
      error: "Error interno del servidor al procesar el contexto",
      code: "CONTEXT_EXTRACTION_ERROR",
    });
  }
};

/**
 * Función helper para obtener organizationId del contexto
 * @param req - Request object
 * @returns string - organizationId
 */
export const getorganizationId = (req: Request): string => {
  if (!req.context?.organizationId) {
    throw new Error("Organización no encontrada en el contexto");
  }
  return req.context.organizationId;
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
 * @returns object - { organizationId, usuario }
 */
export const getContext = (
  req: Request<any, any, any, any>,
): { organizationId: string; usuario: string } => {
  if (!req.context?.organizationId || !req.context?.usuario) {
    throw new Error("Contexto incompleto: faltan organización o usuario");
  }
  return {
    organizationId: req.context.organizationId,
    usuario: req.context.usuario,
  };
};

/**
 * Función helper para obtener solo organizationId (para casos donde no se requiere usuario)
 * @param req - Request object
 * @returns string - organizationId
 */
export const getorganizationIdOnly = (
  req: Request<any, any, any, any>,
): string => {
  if (!req.context?.organizationId) {
    throw new Error("Organización no encontrada en el contexto");
  }
  return req.context.organizationId;
};
