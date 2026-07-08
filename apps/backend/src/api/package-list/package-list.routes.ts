import { Router } from "express";
import * as controller from "./package-list.controller.js";
import {
  getPackageListBySecuenciaSchema,
  registrarPackageListSchema,
} from "./package-list.validator.js";
import { getPurchaseOrderBySecuenciaSchema } from "../purchase-order/purchase-order.validator.js";
import { processRequest } from "zod-express-middleware";
import { requirePermission } from "../../middleware/authMiddleware.js";
import asyncHandler from "../../middleware/async-handler.js";

const router: Router = Router();

// GET /api/inventario/package-lists/by-purchase-order/:secuencia
router.get(
  "/by-purchase-order/:secuencia",
  requirePermission({ purchaseOrder: ["read"] }) as any,
  processRequest({ params: getPurchaseOrderBySecuenciaSchema }),
  asyncHandler(controller.listByPurchaseOrderHandler),
);

// GET /api/inventario/package-lists/:secuencia
router.get(
  "/:secuencia",
  requirePermission({ purchaseOrder: ["read"] }) as any,
  processRequest({ params: getPackageListBySecuenciaSchema }),
  asyncHandler(controller.getPackageListBySecuenciaHandler),
);

// POST /api/inventario/package-lists/purchase-order/:secuencia - Registrar recepción
router.post(
  "/purchase-order/:secuencia",
  requirePermission({ purchaseOrder: ["update"] }) as any,
  processRequest({
    params: getPurchaseOrderBySecuenciaSchema,
    body: registrarPackageListSchema,
  }),
  asyncHandler(controller.registrarPackageListHandler),
);

export default router;
