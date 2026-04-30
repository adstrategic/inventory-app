// 4. Archivo: src/server.ts
import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import session from "express-session";
import {
  requireActiveOrganization,
  requireSession,
} from "./middleware/authMiddleware.js";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./core/auth.js";
import inventarioRoutes from "./routes/inventario.routes.js";
// import organizationRoutes from "./routes/organization.routes.js";
import { extractContext } from "./middleware/context.middleware.js";
import { errorHandler } from "./middleware/errMiddleware.js";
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
  }),
);

// Better Auth handler must be mounted before `express.json()`
// (per Better Auth Express integration docs).
app.all("/api/auth/*", toNodeHandler(auth));

app.use(express.json());

// Rutas públicas (health check)
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Rutas de organización
// Algunas rutas requieren autenticación, otras son públicas (como verificar código)
// app.use("/api/organizations", organizationRoutes);

// Rutas protegidas por módulo
app.use(
  "/api/inventario",
  requireSession(),
  requireActiveOrganization(),
  extractContext,
  inventarioRoutes,
  // requireModule("inventario"),
);

// Manejo de errores
app.use(errorHandler);

app.listen(PORT, () => {
  console.log("--------------------------------");
  console.log(process.env.PDF_SERVICE_URL);
  console.log("--------------------------------");
  console.log(`🚀 Servidor Express corriendo en puerto ${PORT}`);

  // startMetricsServer();
});
