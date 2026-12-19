import {
  emailRecipientsSchema,
  resendDocumentBodySchema,
} from "../../utils/resend-document.validator.js";
import asyncHandler from "../../middleware/async-handler.js";
import { Router } from "express";
import * as controller from "./dispatch-order.controller.js";
import {
  actualizarDispatchOrderSchema,
  listDispatchOrdersSchema,
  getDispatchOrderByIdSchema,
  getDispatchOrderBySecuenciaSchema,
  dispatchOrderPdfQuerySchema,
  crearDispatchOrderHeaderSchema,
  agregarDispatchOrderItemSchema,
  actualizarDispatchOrderItemSchema,
  getDispatchOrderItemByIdSchema,
  actualizarCantidadDevueltaSchema,
  getItemsDisponiblesDevolucionSchema,
  crearDevolucionesSchema,
  anularDispatchOrderSchema,
} from "./dispatch-order.validator.js";
import { processRequest } from "zod-express-middleware";
import { uploadMultiple } from "../../middleware/upload.middleware.js";
import { requirePermission } from "../../middleware/authMiddleware.js";
import z from "zod";
import { getDocumentByIdSchema } from "../documents/documents.validator.js";

const router: Router = Router();

// GET /api/inventario/dispatch-orders - Listar todas las dispatch-orders
router.get(
  "/",
  requirePermission({ dispatchOrder: ["read"] }) as any,
  processRequest({ query: listDispatchOrdersSchema }),
  controller.listDispatchOrdersHandler,
);

// GET /api/inventario/dispatch-orders/:secuencia - Obtener una factura por su secuencia
router.get(
  "/:secuencia",
  requirePermission({ dispatchOrder: ["read"] }) as any,
  processRequest({ params: getDispatchOrderBySecuenciaSchema }),
  controller.getDispatchOrderBySecuenciaHandler,
);

// PUT /api/inventario/dispatch-orders/:id - Actualizar una factura en estado DRAFT
// NOTA: Esta ruta está deshabilitada. Usar los endpoints de items individuales en su lugar.
router.put(
  "/:id",
  requirePermission({ dispatchOrder: ["update"] }) as any,
  processRequest({
    params: getDispatchOrderByIdSchema,
    body: actualizarDispatchOrderSchema,
  }),
  controller.updateDispatchOrderHandler,
);

// PATCH /api/inventario/dispatch-orders/:id/emit - Emitir una factura (cambiar estado a EMITTED)
router.patch(
  "/:id/emit",
  requirePermission({ dispatchOrder: ["emit"] }) as any,
  processRequest({ params: getDispatchOrderByIdSchema }),
  controller.emitDispatchOrderHandler,
);

// POST /api/inventario/dispatch-orders/:secuencia/dispatch - Despachar una factura (EMITTED -> DISPATCHED) con documentos
router.post(
  "/:secuencia/dispatch",
  requirePermission({ dispatchOrder: ["dispatch"] }) as any,
  uploadMultiple as any,
  processRequest({ params: getDispatchOrderBySecuenciaSchema }),
  controller.dispatchOrderHandler,
);

// POST /api/inventario/dispatch-orders/:secuencia/signed-document - Subir el documento firmado despues de despachar (DISPATCHED/INVOICED)
router.post(
  "/:secuencia/signed-document",
  requirePermission({ dispatchOrder: ["dispatch"] }) as any,
  uploadMultiple as any,
  processRequest({ params: getDispatchOrderBySecuenciaSchema }),
  controller.uploadSignedDocumentHandler,
);

// POST /api/inventario/dispatch-orders/:secuencia/regenerate-emitted-pdf - After EMITTED edit: new PDF, S3, email warehouse + client
router.post(
  "/:secuencia/regenerate-emitted-pdf",
  requirePermission({ dispatchOrder: ["create"] }) as any,
  processRequest({
    params: getDispatchOrderBySecuenciaSchema,
    body: z
      .object({
        emails: emailRecipientsSchema.optional(),
        // false: re-emit without emailing the client (the warehouse still is).
        sendEmail: z.boolean().optional(),
      })
      .optional()
      .default({}),
  }),
  controller.regenerateEmittedDispatchOrderPdfHandler,
);

// GET /api/inventario/dispatch-orders/:id/documents - Listar documentos de una dispatch order
router.get(
  "/:secuencia/documents",
  requirePermission({ dispatchOrder: ["read"] }) as any,
  processRequest({ params: getDispatchOrderBySecuenciaSchema }),
  controller.listDispatchOrderDocumentsHandler,
);

// GET /api/inventario/dispatch-orders/documents/:documentId/download - Obtener URL firmada para descargar documento
router.get(
  "/documents/:documentId/download",
  requirePermission({ dispatchOrder: ["read"] }) as any,
  processRequest({ params: getDocumentByIdSchema }),
  controller.getDocumentDownloadUrlHandler,
);

// DELETE /api/inventario/dispatch-orders/documents/:documentId - Eliminar un documento
router.delete(
  "/documents/:documentId",
  requirePermission({ dispatchOrder: ["delete"] }) as any,
  processRequest({ params: getDocumentByIdSchema }),
  controller.deleteDocumentHandler,
);

// DELETE /api/inventario/dispatch-orders/:id - Eliminar una factura en estado DRAFT
router.delete(
  "/:id",
  requirePermission({ dispatchOrder: ["delete"] }) as any,
  processRequest({ params: getDispatchOrderByIdSchema }),
  controller.deleteDispatchOrderHandler,
);

// ===== NUEVAS RUTAS PARA PERSISTENCIA EN TIEMPO REAL =====

// POST /api/inventario/dispatch-orders/headers - Crear solo el encabezado de una dispatch order
router.post(
  "/headers",
  requirePermission({ dispatchOrder: ["create"] }) as any,
  processRequest({ body: crearDispatchOrderHeaderSchema }),
  controller.createDispatchOrderHeaderHandler,
);

// POST /api/inventario/dispatch-orders/:id/items - Agregar un item a una dispatch order
router.post(
  "/:id/items",
  requirePermission({ dispatchOrder: ["create"] }) as any,
  processRequest({
    params: getDispatchOrderByIdSchema,
    body: agregarDispatchOrderItemSchema,
  }),
  controller.addDispatchOrderItemHandler,
);

// PUT /api/inventario/dispatch-orders/:id/items/:itemId - Actualizar un item completo
router.put(
  "/:id/items/:itemId",
  requirePermission({ dispatchOrder: ["update"] }) as any,
  processRequest({
    params: z.intersection(
      getDispatchOrderByIdSchema,
      getDispatchOrderItemByIdSchema,
    ),
    body: actualizarDispatchOrderItemSchema,
  }),
  controller.updateDispatchOrderItemHandler,
);

// DELETE /api/inventario/dispatch-orders/:id/items/:itemId - Eliminar un item de una dispatch order
router.delete(
  "/:id/items/:itemId",
  requirePermission({ dispatchOrder: ["delete"] }) as any,
  processRequest({
    params: z.intersection(
      getDispatchOrderByIdSchema,
      getDispatchOrderItemByIdSchema,
    ),
  }),
  controller.deleteDispatchOrderItemHandler,
);

// PATCH /api/inventario/dispatch-orders/:secuencia/items/:itemId/cantidad-devuelta - Actualizar cantidad devuelta (temporal para tiempo real)
router.patch(
  "/:secuencia/items/:itemId/cantidad-devuelta",
  requirePermission({ dispatchOrder: ["update"] }) as any,
  processRequest({
    params: z.intersection(
      getDispatchOrderBySecuenciaSchema,
      getDispatchOrderItemByIdSchema,
    ),
    body: actualizarCantidadDevueltaSchema,
  }),
  controller.updateCantidadDevueltaHandler,
);

// GET /api/inventario/dispatch-orders/:secuencia/movimientos-salida - Obtener movimientos de salida
router.get(
  "/:secuencia/movimientos-salida",
  requirePermission({ dispatchOrder: ["read"] }) as any,
  processRequest({ params: getDispatchOrderBySecuenciaSchema }),
  controller.obtenerMovimientosSalidaHandler,
);

// GET /api/inventario/dispatch-orders/:secuencia/pdf - Generar y descargar PDF de dispatch order
router.get(
  "/:secuencia/pdf",
  requirePermission({ dispatchOrder: ["read"] }) as any,
  processRequest({
    params: getDispatchOrderBySecuenciaSchema,
    query: dispatchOrderPdfQuerySchema,
  }),
  controller.generatePDFHandler,
);

// POST /api/inventario/dispatch-orders/:secuencia/resend - Reenviar por email
router.post(
  "/:secuencia/resend",
  requirePermission({ dispatchOrder: ["read"] }) as any,
  processRequest({
    params: getDispatchOrderBySecuenciaSchema,
    body: resendDocumentBodySchema,
  }),
  asyncHandler(controller.resendDispatchOrderEmailHandler),
);

// GET /api/inventario/dispatch-orders/:secuencia/devoluciones/items-disponibles - Obtener items disponibles para devolución
router.get(
  "/:secuencia/devoluciones/items-disponibles",
  requirePermission({ dispatchOrder: ["read"] }) as any,
  processRequest({ params: getItemsDisponiblesDevolucionSchema }),
  controller.obtenerItemsDisponiblesDevolucionHandler,
);

// POST /api/inventario/dispatch-orders/:secuencia/devoluciones - Crear devoluciones
router.post(
  "/:secuencia/devoluciones",
  requirePermission({ dispatchOrder: ["create"] }) as any,
  processRequest({
    params: getDispatchOrderBySecuenciaSchema,
    body: crearDevolucionesSchema,
  }),
  controller.crearDevolucionesHandler,
);

// PATCH /api/inventario/dispatch-orders/:secuencia/anular - Anular dispatch order
router.patch(
  "/:secuencia/anular",
  requirePermission({ dispatchOrder: ["update"] }) as any,
  processRequest({
    params: getDispatchOrderBySecuenciaSchema,
    body: anularDispatchOrderSchema,
  }),
  controller.anularDispatchOrderHandler,
);

export default router;
