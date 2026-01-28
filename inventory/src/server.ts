// 4. Archivo: src/server.ts
import "dotenv/config";

import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import session from "express-session";
import { keycloak, memoryStore } from "./config/keycloak";
import { requireOrganization } from "./middleware/auth.middleware";
import inventarioRoutes from "./routes/inventario.routes";
import organizationRoutes from "./routes/organization.routes";
import { extractContext } from "./middleware/context.middleware";
import { errorHandler } from "./middleware/errMiddleware";
// import { restResponseTimeHistogram, startMetricsServer } from "./utils/metrics";
// import responseTime from "response-time";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middlewares globales
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());

// Session middleware (required by keycloak-connect)
if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET environment variable is required");
}

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: memoryStore,
  })
);

// Keycloak middleware (must be after session middleware)
app.use(keycloak.middleware());

// Rutas públicas (health check)
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Rutas de organización
// Algunas rutas requieren autenticación, otras son públicas (como verificar código)
app.use("/api/organizations", organizationRoutes);

// Rutas protegidas por módulo
app.use(
  "/api/inventario",
  keycloak.protect(),
  requireOrganization,
  extractContext,
  inventarioRoutes
  // requireModule("inventario"),
);

// Manejo de errores
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Servidor Express corriendo en puerto ${PORT}`);

  // startMetricsServer();
});
