import { Router } from "express";
import * as controller from "./tmovkar.controller";
import { validate } from "../../middleware/validate";
import {
  tipoMovimientoSchema,
  actualizarTipoMovimientoSchema,
  listTiposMovimientoSchema,
} from "./tmovkar.validator";

const router = Router();

router.get(
  "/",
  validate({ query: listTiposMovimientoSchema }),
  controller.listTiposMovimientoHandler
);
router.get("/:secuencia", controller.getTipoMovimientoBySecuenciaHandler);
router.post(
  "/",
  validate({ body: tipoMovimientoSchema }),
  controller.createTipoMovimientoHandler
);
router.patch(
  "/:id",
  validate({ body: actualizarTipoMovimientoSchema }),
  controller.updateTipoMovimientoHandler
);
router.delete("/:id", controller.deleteTipoMovimientoHandler);

export default router;
