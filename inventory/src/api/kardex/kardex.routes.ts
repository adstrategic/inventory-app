import { Router } from "express";
import { validate } from "../../middleware/validate";
import {
  getKardexBySequenceSchema,
  listKardexSchema,
  updateKardexSettingsSchema,
} from "./kardex.validator";
import * as controller from "./kardex.controller";

const router = Router();

router.get(
  "/",
  validate({ query: listKardexSchema }),
  controller.listKardexHandler
);
// router.get(
//   "/by-key/:productoId/:almacenId",
//   validate({ params: getKardexByKeySchema }),
//   controller.getKardexByKeyHandler
// );
router.get(
  "/:sequence",
  validate({ params: getKardexBySequenceSchema }),
  controller.getKardexBySequenceHandler
);
router.patch(
  "/:id",
  validate({ body: updateKardexSettingsSchema }),
  controller.updateKardexSettingsHandler
);

export default router;
