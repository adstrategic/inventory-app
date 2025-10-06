// 2. Archivo: src/middleware/auth.middleware.ts
import "dotenv/config";
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import jwksClient from "jwks-rsa";

// Extender Request para incluir usuario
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

// Cliente JWKS para obtener claves públicas de Keycloak
const client = jwksClient({
  jwksUri: `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/certs`,
  cache: true,
  rateLimit: true,
  jwksRequestsPerMinute: 5,
});

// Función para obtener la clave de firma
function getKey(header: any, callback: any) {
  client.getSigningKey(header.kid, (err, key: any) => {
    if (err) {
      return callback(err);
    }
    const signingKey = key.getPublicKey();
    callback(null, signingKey);
  });
}

// Middleware principal de autenticación
export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.log("FUnciona");

  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Token no proporcionado" });
    return;
  }

  const token = authHeader.substring(7);

  jwt.verify(
    token,
    getKey,
    {
      algorithms: ["RS256"],
      issuer: `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}`,
    },
    (err, decoded: any) => {
      if (err) {
        console.error("Error verificando token:", err);
        res.status(401).json({ error: "Token inválido" });
        return;
      }

      // Añadir información del usuario al request
      req.user = decoded;
      req.organizationId = decoded.organizationId;
      req.modules = decoded.modules || [];

      next();
    }
  );
};

// Middleware para verificar organización
export const requireOrganization = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.organizationId) {
    res
      .status(403)
      .json({ error: "Usuario no pertenece a ninguna organización" });
    return;
  }
  next();
};

// Middleware para verificar módulos específicos
export const requireModule = (module: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.modules || !req.modules.includes(module)) {
      return res.status(403).json({
        error: `No tienes acceso al módulo: ${module}`,
      });
    }
    next();
  };
};

// Middleware para verificar rol de admin de organización
export const requireOrgAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const roles = req.user?.realm_access?.roles || [];
  if (!roles.includes("org_admin")) {
    res.status(403).json({
      error: "Se requieren permisos de administrador de organización",
    });
    return;
  }
  next();
};
