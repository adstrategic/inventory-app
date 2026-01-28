// src/config/keycloak.ts
import "dotenv/config";
import Keycloak from "keycloak-connect";
import session from "express-session";

// Create memory store for sessions (required by keycloak-connect)
const memoryStore = new session.MemoryStore();

// Keycloak configuration
// Note: When using Authorization Services, the client must be confidential (not bearer-only)
const keycloakConfig: any = {
  realm: process.env.KEYCLOAK_REALM || "cima",
  "auth-server-url": process.env.KEYCLOAK_URL || "http://localhost:8080",
  "ssl-required": "external",
  resource: "sicom-express-api",
  credentials: {
    secret: process.env.KEYCLOAK_CLIENT_SECRET || "",
  },
  "confidential-port": 0,
};

// Initialize Keycloak with session store
const keycloak = new Keycloak({ store: memoryStore }, keycloakConfig);

// Export keycloak instance and memory store
export { keycloak, memoryStore };

// TypeScript type declarations for req.kauth
declare global {
  namespace Express {
    interface Request {
      kauth?: {
        grant?: {
          access_token?: {
            content: {
              sub: string;
              email?: string;
              organizationId?: any;
              realm_access?: { roles: string[] };
              [key: string]: any;
            };
            hasRole(role: string): boolean;
          };
        };
      };
    }
  }
}
