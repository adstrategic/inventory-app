import { Router } from "express";
import * as controller from "./liquidation.controller.js";
import {
  getLiquidationBySecuenciaSchema,
  updateLiquidationNotesSchema,
} from "./liquidation.validator.js";
import { processRequest } from "zod-express-middleware";
import { requirePermission } from "../../middleware/authMiddleware.js";
import asyncHandler from "../../middleware/async-handler.js";

const router: Router = Router();

// A liquidation is a read-only view over purchase-order data, so it reuses the
// purchase-order read permission instead of introducing a new resource.

// GET /api/inventario/liquidations/:secuencia - Datos de la liquidación (JSON)
router.get(
  "/:secuencia",
  requirePermission({ purchaseOrder: ["read"] }) as any,
  processRequest({ params: getLiquidationBySecuenciaSchema }),
  asyncHandler(controller.getLiquidationHandler),
);

// PATCH /api/inventario/liquidations/:secuencia/notes - Notas de la liquidación
router.patch(
  "/:secuencia/notes",
  requirePermission({ purchaseOrder: ["update"] }) as any,
  processRequest({
    params: getLiquidationBySecuenciaSchema,
    body: updateLiquidationNotesSchema,
  }),
  asyncHandler(controller.updateNotesHandler),
);

// GET /api/inventario/liquidations/:secuencia/pdf - Documento de liquidación
router.get(
  "/:secuencia/pdf",
  requirePermission({ purchaseOrder: ["read"] }) as any,
  processRequest({ params: getLiquidationBySecuenciaSchema }),
  asyncHandler(controller.generatePDFHandler),
);

export default router;
