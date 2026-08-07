import { Router } from "express";
import * as controller from "./payable-invoice.controller.js";
import {
  listPayableInvoicesSchema,
  listEligiblePurchaseOrdersSchema,
  getPayableInvoiceBySecuenciaSchema,
  registrarPayableInvoiceSchema,
  registrarPayableInvoiceFromPackageListsSchema,
  registrarPagoPayableSchema,
  registrarNotaCreditoPayableSchema,
  registrarNotaDebitoPayableSchema,
} from "./payable-invoice.validator.js";
import { getPurchaseOrderBySecuenciaSchema } from "../purchase-order/purchase-order.validator.js";
import { processRequest } from "zod-express-middleware";
import { requirePermission } from "../../middleware/authMiddleware.js";
import asyncHandler from "../../middleware/async-handler.js";

const router: Router = Router();

// GET /api/inventario/payable-invoices - Listar
router.get(
  "/",
  requirePermission({ payableInvoice: ["read"] }) as any,
  processRequest({ query: listPayableInvoicesSchema }),
  asyncHandler(controller.listPayableInvoicesHandler),
);

// GET /api/inventario/payable-invoices/eligible-purchase-orders
// MAIN POs with at least one PENDING_INVOICE package list (invoice form selector).
// Registered before /:secuencia so the param route doesn't capture it.
router.get(
  "/eligible-purchase-orders",
  requirePermission({ payableInvoice: ["read"] }) as any,
  processRequest({ query: listEligiblePurchaseOrdersSchema }),
  asyncHandler(controller.listEligiblePurchaseOrdersHandler),
);

// GET /api/inventario/payable-invoices/by-purchase-order/:secuencia
router.get(
  "/by-purchase-order/:secuencia",
  requirePermission({ payableInvoice: ["read"] }) as any,
  processRequest({ params: getPurchaseOrderBySecuenciaSchema }),
  asyncHandler(controller.getByPurchaseOrderHandler),
);

// GET /api/inventario/payable-invoices/:secuencia/movimientos - CXP movements
router.get(
  "/:secuencia/movimientos",
  requirePermission({ payableInvoice: ["read"] }) as any,
  processRequest({ params: getPayableInvoiceBySecuenciaSchema }),
  asyncHandler(controller.getMovimientosCXPHandler),
);

// GET /api/inventario/payable-invoices/:secuencia
router.get(
  "/:secuencia",
  requirePermission({ payableInvoice: ["read"] }) as any,
  processRequest({ params: getPayableInvoiceBySecuenciaSchema }),
  asyncHandler(controller.getPayableInvoiceBySecuenciaHandler),
);

// POST /api/inventario/payable-invoices/:secuencia/pagos - Payment
router.post(
  "/:secuencia/pagos",
  requirePermission({ payableInvoice: ["create"] }) as any,
  processRequest({
    params: getPayableInvoiceBySecuenciaSchema,
    body: registrarPagoPayableSchema,
  }),
  asyncHandler(controller.registrarPagoPayableHandler),
);

// POST /api/inventario/payable-invoices/:secuencia/notas-credito - Credit note
router.post(
  "/:secuencia/notas-credito",
  requirePermission({ payableInvoice: ["create"] }) as any,
  processRequest({
    params: getPayableInvoiceBySecuenciaSchema,
    body: registrarNotaCreditoPayableSchema,
  }),
  asyncHandler(controller.registrarNotaCreditoPayableHandler),
);

// POST /api/inventario/payable-invoices/:secuencia/notas-debito - Debit note
router.post(
  "/:secuencia/notas-debito",
  requirePermission({ payableInvoice: ["create"] }) as any,
  processRequest({
    params: getPayableInvoiceBySecuenciaSchema,
    body: registrarNotaDebitoPayableSchema,
  }),
  asyncHandler(controller.registrarNotaDebitoPayableHandler),
);

// POST /api/inventario/payable-invoices - Registrar desde package lists (MAIN)
router.post(
  "/",
  requirePermission({ payableInvoice: ["create"] }) as any,
  processRequest({ body: registrarPayableInvoiceFromPackageListsSchema }),
  asyncHandler(controller.registrarFromPackageListsHandler),
);

// POST /api/inventario/payable-invoices/purchase-order/:secuencia - Registrar (SECONDARY)
router.post(
  "/purchase-order/:secuencia",
  requirePermission({ payableInvoice: ["create"] }) as any,
  processRequest({
    params: getPurchaseOrderBySecuenciaSchema,
    body: registrarPayableInvoiceSchema,
  }),
  asyncHandler(controller.registrarPayableInvoiceHandler),
);

export default router;
