import { Router } from "express";
import * as controller from "./banks.controller.js";
import {
  listBanksSchema,
  getBankBySequenceSchema,
  createBankSchema,
  updateBankSchema,
  deleteBankSchema,
} from "./banks.validator.js";
import { processRequest } from "zod-express-middleware";
import asyncHandler from "../../middleware/async-handler.js";

const router: Router = Router();

// GET /api/inventario/banks - List all banks
router.get(
  "/",
  processRequest({ query: listBanksSchema }),
  asyncHandler(controller.listBanksHandler),
);

// GET /api/inventario/banks/:secuencia - Get bank by sequence
router.get(
  "/:secuencia",
  processRequest({ params: getBankBySequenceSchema }),
  asyncHandler(controller.getBankBySequenceHandler),
);

// POST /api/inventario/banks - Create bank
router.post(
  "/",
  processRequest({ body: createBankSchema }),
  asyncHandler(controller.createBankHandler),
);

// PUT /api/inventario/banks/:secuencia - Update bank
router.put(
  "/:secuencia",
  processRequest({
    params: getBankBySequenceSchema,
    body: updateBankSchema,
  }),
  asyncHandler(controller.updateBankHandler),
);

// DELETE /api/inventario/banks/:secuencia - Delete bank
router.delete(
  "/:secuencia",
  processRequest({ params: deleteBankSchema }),
  asyncHandler(controller.deleteBankHandler),
);

export default router;
