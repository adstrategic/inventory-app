import { resendDocumentBodySchema } from "../../utils/resend-document.validator.js";
import { Router } from "express";
import * as controller from "./factura.controller.js";
import {
  crearFacturaSchema,
  listFacturasSchema,
  getFacturaBySecuenciaSchema,
  sendStatementSchema,
  getStatementPdfSchema,
  registrarPagoSchema,
  registrarNotaDebitoSchema,
  registrarNotaCreditoSchema,
  registrarNotaCreditoConDevolucionSchema,
  getFacturaByIdSchema,
  voidFacturaSchema,
  unvoidFacturaSchema,
} from "./factura.validator.js";
import { getDocumentByIdSchema } from "../documents/documents.validator.js";
import { processRequest } from "zod-express-middleware";
import asyncHandler from "../../middleware/async-handler.js";
import { requirePermission } from "../../middleware/authMiddleware.js";

const router: Router = Router();

// GET /api/inventario/facturas - Listar todas las facturas
router.get(
  "/",
  requirePermission({ invoice: ["read"] }) as any,
  processRequest({ query: listFacturasSchema }),
  asyncHandler(controller.listFacturasHandler),
);

// GET /api/inventario/facturas/statement/clients-with-outstanding - Clientes con saldo y factura vencida
router.get(
  "/statement/clients-with-outstanding",
  requirePermission({ invoice: ["read"] }) as any,
  asyncHandler(controller.getClientsWithOutstandingBalanceHandler),
);

// GET /api/inventario/facturas/statement/pdf - Descargar PDF de statement
router.get(
  "/statement/pdf",
  requirePermission({ invoice: ["read"] }) as any,
  processRequest({ query: getStatementPdfSchema }),
  asyncHandler(controller.downloadStatementPDFHandler),
);

// POST /api/inventario/facturas/statement/send - Enviar statement por email
router.post(
  "/statement/send",
  requirePermission({ invoice: ["read"] }) as any,
  processRequest({ body: sendStatementSchema }),
  asyncHandler(controller.sendStatementHandler),
);

// POST /api/inventario/facturas/:id/pagos - Registrar un pago
router.post(
  "/:id/pagos",
  requirePermission({ invoice: ["update"] }) as any,
  processRequest({
    params: getFacturaByIdSchema,
    body: registrarPagoSchema,
  }),
  asyncHandler(controller.registrarPagoHandler),
);

// POST /api/inventario/facturas/:id/notas-debito - Registrar una nota débito
router.post(
  "/:id/notas-debito",
  requirePermission({ invoice: ["update"] }) as any,
  processRequest({
    params: getFacturaByIdSchema,
    body: registrarNotaDebitoSchema,
  }),
  asyncHandler(controller.registrarNotaDebitoHandler),
);

// POST /api/inventario/facturas/:id/notas-credito - Registrar una nota crédito simple
router.post(
  "/:id/notas-credito",
  requirePermission({ invoice: ["update"] }) as any,
  processRequest({
    params: getFacturaByIdSchema,
    body: registrarNotaCreditoSchema,
  }),
  asyncHandler(controller.registrarNotaCreditoHandler),
);

// GET /api/inventario/facturas/:id/items-disponibles-devolucion - Obtener items disponibles para devolución
router.get(
  "/:id/items-disponibles-devolucion",
  requirePermission({ invoice: ["read"] }) as any,
  processRequest({ params: getFacturaByIdSchema }),
  asyncHandler(controller.obtenerItemsFacturaParaDevolucionHandler),
);

// POST /api/inventario/facturas/:id/notas-credito-con-devolucion - Registrar una nota crédito con devolución
router.post(
  "/:id/notas-credito-con-devolucion",
  requirePermission({ invoice: ["update"] }) as any,
  processRequest({
    params: getFacturaByIdSchema,
    body: registrarNotaCreditoConDevolucionSchema,
  }),
  asyncHandler(controller.registrarNotaCreditoConDevolucionHandler),
);

// PATCH /api/inventario/facturas/:id/void - Void an invoice
router.patch(
  "/:id/void",
  requirePermission({ invoice: ["void"] }) as any,
  processRequest({
    params: getFacturaByIdSchema,
    body: voidFacturaSchema,
  }),
  asyncHandler(controller.voidFacturaHandler),
);

// PATCH /api/inventario/facturas/:id/unvoid - Unvoid an invoice
router.patch(
  "/:id/unvoid",
  requirePermission({ invoice: ["void"] }) as any,
  processRequest({
    params: getFacturaByIdSchema,
    body: unvoidFacturaSchema,
  }),
  asyncHandler(controller.unvoidFacturaHandler),
);

// GET /api/inventario/facturas/:secuencia/movimientos-cxc - Obtener movimientos CXC
router.get(
  "/:id/movimientos-cxc",
  requirePermission({ invoice: ["read"] }) as any,
  processRequest({ params: getFacturaByIdSchema }),
  asyncHandler(controller.getMovimientosCXCHandler),
);

// GET /api/inventario/facturas/:secuencia/pdf - Generar y descargar PDF de factura
router.get(
  "/:secuencia/pdf",
  requirePermission({ invoice: ["read"] }) as any,
  processRequest({ params: getFacturaBySecuenciaSchema }),
  asyncHandler(controller.generatePDFHandler),
);

// POST /api/inventario/facturas/:secuencia/resend - Reenviar factura por email
router.post(
  "/:secuencia/resend",
  requirePermission({ invoice: ["read"] }) as any,
  processRequest({
    params: getFacturaBySecuenciaSchema,
    body: resendDocumentBodySchema,
  }),
  asyncHandler(controller.resendInvoiceEmailHandler),
);

// GET /api/inventario/facturas/:secuencia - Obtener una factura por su secuencia
router.get(
  "/:secuencia",
  requirePermission({ invoice: ["read"] }) as any,
  processRequest({ params: getFacturaBySecuenciaSchema }),
  asyncHandler(controller.getFacturaBySecuenciaHandler),
);

// POST /api/inventario/facturas - Crear una factura
router.post(
  "/",
  requirePermission({ invoice: ["create"] }) as any,
  processRequest({ body: crearFacturaSchema }),
  asyncHandler(controller.createFacturaHandler),
);

// GET /api/inventario/facturas/documents/:documentId/download - Obtener URL firmada para descargar documento
router.get(
  "/documents/:documentId/download",
  requirePermission({ invoice: ["read"] }) as any,
  processRequest({ params: getDocumentByIdSchema }),
  asyncHandler(controller.getDocumentDownloadUrlHandler),
);

// DELETE /api/inventario/facturas/documents/:documentId - Eliminar un documento
router.delete(
  "/documents/:documentId",
  requirePermission({ invoice: ["delete"] }) as any,
  processRequest({ params: getDocumentByIdSchema }),
  controller.deleteDocumentHandler,
);

export default router;
