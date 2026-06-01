// src/middleware/context.middleware.ts
import type { Request, Response, NextFunction } from "express";
import { getPeriodoActivo } from "../api/periodo/periodo.service.js";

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
        /** Active working month (1–12) from the user's selected period. */
        mes: number;
        /** Active working year (2-digit, e.g. 25 for 2025). */
        ano: number;
      };
    }
  }
}

/**
 * Middleware para extraer y estandarizar organizationId y usuario del request
 * Este middleware debe ejecutarse después de keycloak.protect() y requireOrganization
 * Now extracts from req.kauth.grant.access_token.content
 */
export const extractContext = async (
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
      // Resolve the user's active working period (fast indexed DB lookup)
      const userId = authUser?.id ?? null;
      let mes: number;
      let ano: number;
      if (userId) {
        try {
          const periodo = await getPeriodoActivo(userId, activeOrgId);
          mes = periodo.mes;
          ano = periodo.ano;
        } catch {
          // Fallback to current calendar month if lookup fails
          const now = new Date();
          mes = now.getMonth() + 1;
          ano = now.getFullYear() % 100;
        }
      } else {
        const now = new Date();
        mes = now.getMonth() + 1;
        ano = now.getFullYear() % 100;
      }

      req.context = {
        organizationId: activeOrgId,
        usuario: usuarioFromAuth,
        organizationIdRaw: activeOrgId,
        usuarioRaw: authUser,
        mes,
        ano,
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
 * Función helper para obtener el contexto completo del request.
 * Incluye organizationId, usuario, y el período activo (mes, ano).
 */
export const getContext = (
  req: Request<any, any, any, any>,
): { organizationId: string; usuario: string; mes: number; ano: number } => {
  if (!req.context?.organizationId || !req.context?.usuario) {
    throw new Error("Contexto incompleto: faltan organización o usuario");
  }
  return {
    organizationId: req.context.organizationId,
    usuario: req.context.usuario,
    mes: req.context.mes,
    ano: req.context.ano,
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
