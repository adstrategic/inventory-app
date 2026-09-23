// 4. Archivo: src/server.ts
import "dotenv/config";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import {
  requireActiveOrganization,
  requireSession,
} from "./middleware/authMiddleware.js";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./core/auth.js";
import inventarioRoutes from "./routes/inventario.routes.js";
import publicRoutes from "./routes/public.routes.js";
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

app.use(express.json({ limit: "25mb" }));

// Rutas públicas (health check)
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/public", publicRoutes);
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

const requiredEnvVars = [
  "PORT",
  "FRONTEND_URL",
  "PDF_SERVICE_SECRET",
  "DATABASE_URL",
  "AWS_REGION",
  "AWS_S3_BUCKET_NAME",
  "AWS_ACCESS_KEY_ID",
  "AWS_SECRET_ACCESS_KEY",
  "RESEND_API_KEY",
  "RESEND_FROM_EMAIL",
  "BETTER_AUTH_SECRET",
  "SINGLE_ORG_ID",
  "SEED_ORG_NAME",
  "SEED_ORG_SLUG",
  "SEED_ADMIN_EMAIL",
  "SEED_ADMIN_PASSWORD",
  "SEED_ADMIN_NAME",
  "PDF_SERVICE_URL",
  "NODE_ENV",
] as const;

app.listen(PORT, () => {
  console.log("--------------------------------");
  console.log(process.env.PDF_SERVICE_URL);
  console.log("--------------------------------");
  console.log("Environment variables status:");
  for (const envName of requiredEnvVars) {
    const value = process.env[envName];
    console.log(`- ${envName}: ${value ? "set" : "missing"}`);
  }
  console.log("--------------------------------");
  console.log(`🚀 Servidor Express corriendo en puerto ${PORT}`);

  // startMetricsServer();
});
