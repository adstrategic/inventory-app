import { Router } from "express";
import { validate } from "../../middleware/validate.js";
import {
  getKardexBySecuenciaSchema,
  listKardexSchema,
  updateKardexSettingsSchema,
  listKardexLotesSchema,
  getKardexLotesByKardexIdSchema,
  getLotesDisponiblesSchema,
} from "./kardex.validator.js";
import * as controller from "./kardex.controller.js";

const router: Router = Router();

router.get(
  "/",
  validate({ query: listKardexSchema }),
  controller.listKardexHandler,
);

// Nuevo endpoint para obtener lotes disponibles por producto y almacén
router.get(
  "/lotes-disponibles",
  validate({ query: getLotesDisponiblesSchema }),
  controller.getLotesDisponiblesHandler,
);

router.get(
  "/:secuencia",
  validate({ params: getKardexBySecuenciaSchema }),
  controller.getKardexBySecuenciaHandler,
);

router.patch(
  "/:id",
  validate({ body: updateKardexSettingsSchema }),
  controller.updateKardexSettingsHandler,
);

router.get(
  "/:id/lotes",
  validate({
    params: getKardexLotesByKardexIdSchema,
    query: listKardexLotesSchema,
  }),
  controller.listKardexLotesHandler,
);

export default router;
