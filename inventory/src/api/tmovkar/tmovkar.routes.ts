import { Router } from "express";
import * as controller from "./tmovkar.controller";
import { validate } from "../../middleware/validate";
import {
  tipoMovimientoSchema,
  actualizarTipoMovimientoSchema,
  listTiposMovimientoSchema,
} from "./tmovkar.validator";
import asyncHandler from "../../middleware/async-handler";

const router = Router();

router.get(
  "/",
  validate({ query: listTiposMovimientoSchema }),
  asyncHandler(controller.listTiposMovimientoHandler)
);
router.get(
  "/available-purposes",
  asyncHandler(controller.getAvailablePurposesHandler)
);
router.get(
  "/next-available-class",
  asyncHandler(controller.getNextAvailableClassHandler)
);
router.get(
  "/:secuencia",
  asyncHandler(controller.getTipoMovimientoBySecuenciaHandler)
);
router.post(
  "/",
  validate({ body: tipoMovimientoSchema }),
  asyncHandler(controller.createTipoMovimientoHandler)
);
router.patch(
  "/:id",
  validate({ body: actualizarTipoMovimientoSchema }),
  asyncHandler(controller.updateTipoMovimientoHandler)
);
router.delete("/:id", asyncHandler(controller.deleteTipoMovimientoHandler));

export default router;
