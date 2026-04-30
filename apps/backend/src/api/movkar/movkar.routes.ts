import { Router } from "express";
import * as controller from "./movkar.controller.js";
import {
  buscarMovimientosSchema,
  crearMovimientoSchema,
  crearMovimientosBulkSchema,
  actualizarCostoCeroSchema,
  obtenerUltimoLoteSchema,
} from "./movkar.validator.js";
import { processRequest } from "zod-express-middleware";

const router: Router = Router();

// GET /api/movkar - Listar movimientos con filtros y paginación
router.get(
  "/",
  processRequest({ query: buscarMovimientosSchema }),
  controller.listarMovimientosHandler,
);

// GET /api/movkar/costo-promedio - Obtener costo promedio del kardex
router.get("/costo-promedio", controller.obtenerCostoPromedioHandler);

// GET /api/movkar/ultimo-lote - Obtener último lote disponible
router.get(
  "/ultimo-lote",
  processRequest({ query: obtenerUltimoLoteSchema }),
  controller.obtenerUltimoLoteHandler,
);

// POST /api/movkar/bulk - Crear múltiples movimientos en una transacción
router.post(
  "/bulk",
  processRequest({ body: crearMovimientosBulkSchema }),
  controller.crearMovimientosBulkHandler,
);

// GET /api/movkar/:secuencial - Obtener movimiento por secuencial
router.get("/:secuencial", controller.obtenerMovimientoPorSecuencialHandler);

// PATCH /api/movkar/:id - Actualizar costo de entrada temporal cero
router.patch(
  "/:id",
  processRequest({ body: actualizarCostoCeroSchema }),
  controller.actualizarCostoCeroHandler,
);

// POST /api/movkar - Crear nuevo movimiento
router.post(
  "/",
  processRequest({ body: crearMovimientoSchema }),
  controller.crearMovimientoHandler,
);

export default router;
