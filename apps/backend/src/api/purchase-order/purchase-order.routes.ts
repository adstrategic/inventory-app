import { Router } from "express";
import * as controller from "./purchase-order.controller.js";
import {
  listPurchaseOrdersSchema,
  getPurchaseOrderBySecuenciaSchema,
  getPurchaseOrderItemByIdSchema,
  crearPurchaseOrderHeaderSchema,
  actualizarPurchaseOrderSchema,
  agregarPurchaseOrderItemSchema,
  actualizarPurchaseOrderItemSchema,
  issuePurchaseOrderSchema,
  reissuePurchaseOrderSchema,
  voidPurchaseOrderSchema,
} from "./purchase-order.validator.js";
import { resendDocumentBodySchema } from "../../utils/resend-document.validator.js";
import { processRequest } from "zod-express-middleware";
import { requirePermission } from "../../middleware/authMiddleware.js";
import asyncHandler from "../../middleware/async-handler.js";
import z from "zod";

const router: Router = Router();

// GET /api/inventario/purchase-orders - Listar
router.get(
  "/",
  requirePermission({ purchaseOrder: ["read"] }) as any,
  processRequest({ query: listPurchaseOrdersSchema }),
  asyncHandler(controller.listPurchaseOrdersHandler),
);

// GET /api/inventario/purchase-orders/siguiente-numero
router.get(
  "/siguiente-numero",
  requirePermission({ purchaseOrder: ["read"] }) as any,
  asyncHandler(controller.getSiguienteNumeroHandler),
);

// GET /api/inventario/purchase-orders/main-orders - MAIN orders for parent selector
router.get(
  "/main-orders",
  requirePermission({ purchaseOrder: ["read"] }) as any,
  asyncHandler(controller.listMainPurchaseOrdersHandler),
);

// GET /api/inventario/purchase-orders/:secuencia
router.get(
  "/:secuencia",
  requirePermission({ purchaseOrder: ["read"] }) as any,
  processRequest({ params: getPurchaseOrderBySecuenciaSchema }),
  asyncHandler(controller.getPurchaseOrderBySecuenciaHandler),
);

// GET /api/inventario/purchase-orders/:secuencia/pdf
router.get(
  "/:secuencia/pdf",
  requirePermission({ purchaseOrder: ["read"] }) as any,
  processRequest({ params: getPurchaseOrderBySecuenciaSchema }),
  asyncHandler(controller.generatePDFHandler),
);

// POST /api/inventario/purchase-orders/:secuencia/resend - Reenviar por email
router.post(
  "/:secuencia/resend",
  requirePermission({ purchaseOrder: ["read"] }) as any,
  processRequest({
    params: getPurchaseOrderBySecuenciaSchema,
    body: resendDocumentBodySchema,
  }),
  asyncHandler(controller.resendPurchaseOrderEmailHandler),
);

// POST /api/inventario/purchase-orders/headers - Crear header
router.post(
  "/headers",
  requirePermission({ purchaseOrder: ["create"] }) as any,
  processRequest({ body: crearPurchaseOrderHeaderSchema }),
  asyncHandler(controller.createPurchaseOrderHeaderHandler),
);

// PUT /api/inventario/purchase-orders/:secuencia - Actualizar header (DRAFT)
router.put(
  "/:secuencia",
  requirePermission({ purchaseOrder: ["update"] }) as any,
  processRequest({
    params: getPurchaseOrderBySecuenciaSchema,
    body: actualizarPurchaseOrderSchema,
  }),
  asyncHandler(controller.updatePurchaseOrderHandler),
);

// DELETE /api/inventario/purchase-orders/:secuencia - Eliminar (DRAFT)
router.delete(
  "/:secuencia",
  requirePermission({ purchaseOrder: ["delete"] }) as any,
  processRequest({ params: getPurchaseOrderBySecuenciaSchema }),
  asyncHandler(controller.deletePurchaseOrderHandler),
);

// PATCH /api/inventario/purchase-orders/:secuencia/issue - Emitir
router.patch(
  "/:secuencia/issue",
  requirePermission({ purchaseOrder: ["issue"] }) as any,
  processRequest({
    params: getPurchaseOrderBySecuenciaSchema,
    body: issuePurchaseOrderSchema,
  }),
  asyncHandler(controller.issuePurchaseOrderHandler),
);

// PATCH /api/inventario/purchase-orders/:secuencia/reissue - Re-emitir (resend PDF + email)
router.patch(
  "/:secuencia/reissue",
  requirePermission({ purchaseOrder: ["issue"] }) as any,
  processRequest({
    params: getPurchaseOrderBySecuenciaSchema,
    body: reissuePurchaseOrderSchema,
  }),
  asyncHandler(controller.reissuePurchaseOrderHandler),
);

// PATCH /api/inventario/purchase-orders/:secuencia/void - Anular (ISSUED)
router.patch(
  "/:secuencia/void",
  requirePermission({ purchaseOrder: ["void"] }) as any,
  processRequest({
    params: getPurchaseOrderBySecuenciaSchema,
    body: voidPurchaseOrderSchema,
  }),
  asyncHandler(controller.voidPurchaseOrderHandler),
);

// POST /api/inventario/purchase-orders/:secuencia/items - Agregar item
router.post(
  "/:secuencia/items",
  requirePermission({ purchaseOrder: ["create"] }) as any,
  processRequest({
    params: getPurchaseOrderBySecuenciaSchema,
    body: agregarPurchaseOrderItemSchema,
  }),
  asyncHandler(controller.addPurchaseOrderItemHandler),
);

// PUT /api/inventario/purchase-orders/:secuencia/items/:itemId - Actualizar item
router.put(
  "/:secuencia/items/:itemId",
  requirePermission({ purchaseOrder: ["update"] }) as any,
  processRequest({
    params: z.intersection(
      getPurchaseOrderBySecuenciaSchema,
      getPurchaseOrderItemByIdSchema,
    ),
    body: actualizarPurchaseOrderItemSchema,
  }),
  asyncHandler(controller.updatePurchaseOrderItemHandler),
);

// DELETE /api/inventario/purchase-orders/:secuencia/items/:itemId - Eliminar item
router.delete(
  "/:secuencia/items/:itemId",
  requirePermission({ purchaseOrder: ["delete"] }) as any,
  processRequest({
    params: z.intersection(
      getPurchaseOrderBySecuenciaSchema,
      getPurchaseOrderItemByIdSchema,
    ),
  }),
  asyncHandler(controller.deletePurchaseOrderItemHandler),
);

export default router;
