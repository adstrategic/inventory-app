import { Router } from "express";
import * as controller from "./reservations.controller.js";
import {
  createReservationSchema,
  listReservationsSchema,
  getReservationByIdSchema,
  releaseReservationSchema,
  getReservedQuantityByLoteSchema,
} from "./reservations.validator.js";
import { processRequest } from "zod-express-middleware";

const router: Router = Router();

// GET /api/inventario/reservations - List reservations
router.get(
  "/",
  processRequest({ query: listReservationsSchema }),
  controller.listReservationsHandler,
);

// POST /api/inventario/reservations - Create reservation
router.post(
  "/",
  processRequest({ body: createReservationSchema }),
  controller.createReservationHandler,
);

// GET /api/inventario/reservations/:id - Get reservation by ID
router.get(
  "/:id",
  processRequest({ params: getReservationByIdSchema }),
  controller.getReservationByIdHandler,
);

// PATCH /api/inventario/reservations/:id/release - Release reservation
router.patch(
  "/:id/release",
  processRequest({
    params: getReservationByIdSchema,
    body: releaseReservationSchema,
  }),
  controller.releaseReservationHandler,
);

// GET /api/inventario/reservations/by-lote/:kardexLoteId - Get reserved quantity by lote
router.get(
  "/by-lote/:kardexLoteId",
  processRequest({ params: getReservedQuantityByLoteSchema }),
  controller.getReservedQuantityByLoteHandler,
);

export default router;
