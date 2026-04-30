import { Router } from "express";
import * as controller from "./mov-cxc.controller.js";
import {
  listMovCXCSchema,
  getMovCXCBySecuenciaSchema,
} from "./mov-cxc.validator.js";
import { processRequest } from "zod-express-middleware";
import asyncHandler from "../../middleware/async-handler.js";

const router: Router = Router();

// GET /api/inventario/mov-cxc/credit-notes - Listar credit notes
router.get(
  "/credit-notes",
  processRequest({ query: listMovCXCSchema }),
  asyncHandler(controller.listCreditNotesHandler),
);

// GET /api/inventario/mov-cxc/debit-notes - Listar debit notes
router.get(
  "/debit-notes",
  processRequest({ query: listMovCXCSchema }),
  asyncHandler(controller.listDebitNotesHandler),
);

// GET /api/inventario/mov-cxc/credit-notes/:secuencia - Obtener credit note por secuencia
router.get(
  "/credit-notes/:secuencia",
  processRequest({ params: getMovCXCBySecuenciaSchema }),
  asyncHandler(controller.getCreditNoteBySecuenciaHandler),
);

// GET /api/inventario/mov-cxc/debit-notes/:secuencia - Obtener debit note por secuencia
router.get(
  "/debit-notes/:secuencia",
  processRequest({ params: getMovCXCBySecuenciaSchema }),
  asyncHandler(controller.getDebitNoteBySecuenciaHandler),
);

export default router;
