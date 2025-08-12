// 4. Archivo: src/server.ts
import "dotenv/config";

import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import {
  authenticate,
  requireOrganization,
  requireModule,
} from "./middleware/auth.middleware";
import inventarioRoutes from "./routes/inventario.routes";
import organizationRoutes from "./routes/organization.routes";
import { PrismaClient } from "@prisma/client";
// import { restResponseTimeHistogram, startMetricsServer } from "./utils/metrics";
// import responseTime from "response-time";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
export const prisma = new PrismaClient();

// Middlewares globales
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);
app.use(express.json());

// app.use(
//   responseTime((req: Request, res: Response, time: number) => {
//     if (req?.route?.path) {
//       restResponseTimeHistogram.observe(
//         {
//           method: req.method,
//           route: req.route.path,
//           status_code: res.statusCode,
//         },
//         time / 1000
//       );
//     }
//   })
// );

// Rutas públicas (health check)
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Rutas de organización (requieren autenticación)
app.use("/api/organizations", authenticate, organizationRoutes);

// Rutas protegidas por módulo
app.use(
  "/api/inventario",
  authenticate,
  requireOrganization,
  // requireModule("inventario"),
  inventarioRoutes
);

// Manejo de errores
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error(err.stack);
    console.log(err);
    res.status(500).json({ error: "Error interno del servidor" });
  }
);

app.listen(PORT, () => {
  console.log(`🚀 Servidor Express corriendo en puerto ${PORT}`);

  // startMetricsServer();
});
