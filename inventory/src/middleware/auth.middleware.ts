// src/middleware/auth.middleware.ts
import { Request, Response, NextFunction } from "express";
import { keycloak as keycloakInstance } from "../config/keycloak";

// Re-export keycloak for use in routes
export { keycloakInstance as keycloak };

// Extender Request para incluir usuario (compatibilidad con código existente)
declare global {
  namespace Express {
    interface Request {
      user?: any;
      organizationId?: any;
      modules?: string[];
      // Propiedades estandarizadas (definidas en context.middleware.ts)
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
 * Helper function to extract token content from req.kauth
 * This populates req.user and req.organizationId for backward compatibility
 */
function extractTokenData(req: Request) {
  const token = req.kauth?.grant?.access_token;
  if (!token) {
    return null;
  }

  const content = token.content;

  // Populate req.user for backward compatibility
  req.user = {
    ...content,
    sub: content.sub,
    email: content.email,
    roles: content.realm_access?.roles || [],
  };

  // Populate req.organizationId for backward compatibility
  req.organizationId = content.organizationId;
  req.modules = content.modules || [];

  return token;
}

// Middleware para verificar organización
export const requireOrganization = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Extract token data if not already done
  if (!req.user) {
    extractTokenData(req);
  }

  if (!req.organizationId) {
    res
      .status(403)
      .json({ error: "Usuario no pertenece a ninguna organización" });
    return;
  }
  next();
};

// Middleware para verificar rol de admin de organización
export const requireOrgAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Extract token data if not already done
  if (!req.user) {
    extractTokenData(req);
  }

  const token = req.kauth?.grant?.access_token;
  if (!token) {
    res.status(401).json({ error: "Token no proporcionado" });
    return;
  }

  // Use keycloak's hasRole method or check roles array
  const roles = req.user?.roles || req.user?.realm_access?.roles || [];
  // Aceptar tanto "admin" como "org_admin" para compatibilidad
  if (!roles.includes("org_admin")) {
    res.status(403).json({
      error: "Se requieren permisos de administrador de organización",
    });
    return;
  }
  next();
};
