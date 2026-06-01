// src/api/periodo/periodo.routes.ts
import { Router } from "express";
import * as controller from "./periodo.controller.js";

const router: Router = Router();

// List available periods (distinct mes/ano from Kardex + current month)
router.get("/disponibles", controller.listPeriodosDisponiblesHandler);

// Get current user's active working period
router.get("/activo", controller.getPeriodoActivoHandler);

// Set current user's active working period
router.post("/activo", controller.setPeriodoActivoHandler);

// Check whether the previous month needs to be closed
router.get("/status", controller.getPeriodoStatusHandler);

// Validate that a period can be closed (no zero-cost entries)
router.get("/cierre/validar", controller.validarCierreHandler);

// Execute the month-end closing process
router.post("/cierre", controller.cerrarMesHandler);

export default router;
