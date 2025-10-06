import { Router } from "express";
import * as controller from "./movkar.controller";
import { validate } from "../../middleware/validate";
import {
  buscarMovimientosSchema,
  crearMovimientoCompletoSchema,
} from "./movkar.validator";

const router = Router();

// GET /api/movkar - Listar movimientos con filtros y paginación
router.get(
  "/",
  validate({ query: buscarMovimientosSchema }),
  controller.listarMovimientosHandler
);

// GET /api/movkar/costo-promedio - Obtener costo promedio del kardex
router.get("/costo-promedio", controller.obtenerCostoPromedioHandler);

// GET /api/movkar/:secuencial - Obtener movimiento por secuencial
router.get("/:secuencial", controller.obtenerMovimientoPorSecuencialHandler);

// POST /api/movkar - Crear nuevo movimiento
router.post(
  "/",
  validate({ body: crearMovimientoCompletoSchema }),
  controller.crearMovimientoHandler
);

export default router;
