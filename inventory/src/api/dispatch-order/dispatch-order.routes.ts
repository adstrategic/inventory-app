import { Router } from "express";
import * as controller from "./dispatch-order.controller";
import {
  crearDispatchOrderSchema,
  actualizarDispatchOrderSchema,
  listDispatchOrdersSchema,
  getDispatchOrderByIdSchema,
  getDispatchOrderBySecuenciaSchema,
  crearDispatchOrderHeaderSchema,
  agregarDispatchOrderItemSchema,
  actualizarDispatchOrderItemSchema,
  getDispatchOrderItemByIdSchema,
} from "./dispatch-order.validator";
import { getDocumentByIdSchema } from "../dispatch-order-documents/dispatch-order-documents.validator";
import { processRequest } from "zod-express-middleware";
import { uploadMultiple } from "../../middleware/upload.middleware";
import z from "zod";

const router = Router();

// GET /api/inventario/facturas - Listar todas las facturas
router.get(
  "/",
  processRequest({ query: listDispatchOrdersSchema }),
  controller.listDispatchOrdersHandler
);

// GET /api/inventario/facturas/siguiente-numero - Obtener el siguiente número de factura
router.get(
  "/siguiente-numero",
  controller.getSiguienteNumeroDispatchOrderHandler
);

// GET /api/inventario/facturas/:secuencia - Obtener una factura por su secuencia
router.get(
  "/:secuencia",
  processRequest({ params: getDispatchOrderBySecuenciaSchema }),
  controller.getDispatchOrderBySecuenciaHandler
);

// POST /api/inventario/facturas - Crear una nueva factura en estado DRAFT
router.post(
  "/",
  processRequest({ body: crearDispatchOrderSchema }),
  controller.createDispatchOrderHandler
);

// PUT /api/inventario/facturas/:id - Actualizar una factura en estado DRAFT
// NOTA: Esta ruta está deshabilitada. Usar los endpoints de items individuales en su lugar.
router.put(
  "/:id",
  processRequest({
    params: getDispatchOrderByIdSchema,
    body: actualizarDispatchOrderSchema,
  }),
  controller.updateDispatchOrderHandler
);

// PATCH /api/inventario/facturas/:id/emit - Emitir una factura (cambiar estado a EMITTED)
router.patch(
  "/:id/emit",
  processRequest({ params: getDispatchOrderByIdSchema }),
  controller.emitDispatchOrderHandler
);

// POST /api/inventario/facturas/:secuencia/dispatch - Despachar una factura (EMITTED -> DISPATCHED) con documentos
router.post(
  "/:secuencia/dispatch",
  uploadMultiple as any,
  processRequest({ params: getDispatchOrderBySecuenciaSchema }),
  controller.dispatchOrderHandler
);

// GET /api/inventario/facturas/:id/documents - Listar documentos de una dispatch order
router.get(
  "/:secuencia/documents",
  processRequest({ params: getDispatchOrderBySecuenciaSchema }),
  controller.listDispatchOrderDocumentsHandler
);

// GET /api/inventario/facturas/documents/:documentId/download - Obtener URL firmada para descargar documento
router.get(
  "/documents/:documentId/download",
  processRequest({ params: getDocumentByIdSchema }),
  controller.getDocumentDownloadUrlHandler
);

// DELETE /api/inventario/facturas/documents/:documentId - Eliminar un documento
router.delete(
  "/documents/:documentId",
  processRequest({ params: getDocumentByIdSchema }),
  controller.deleteDocumentHandler
);

// DELETE /api/inventario/facturas/:id - Eliminar una factura en estado DRAFT
router.delete(
  "/:id",
  processRequest({ params: getDispatchOrderByIdSchema }),
  controller.deleteDispatchOrderHandler
);

// ===== NUEVAS RUTAS PARA PERSISTENCIA EN TIEMPO REAL =====

// POST /api/inventario/facturas/headers - Crear solo el encabezado de una dispatch order
router.post(
  "/headers",
  processRequest({ body: crearDispatchOrderHeaderSchema }),
  controller.createDispatchOrderHeaderHandler
);

// POST /api/inventario/facturas/:id/items - Agregar un item a una dispatch order
router.post(
  "/:id/items",
  processRequest({
    params: getDispatchOrderByIdSchema,
    body: agregarDispatchOrderItemSchema,
  }),
  controller.addDispatchOrderItemHandler
);

// PUT /api/inventario/facturas/:id/items/:itemId - Actualizar un item completo
router.put(
  "/:id/items/:itemId",
  processRequest({
    params: z.intersection(
      getDispatchOrderByIdSchema,
      getDispatchOrderItemByIdSchema
    ),
    body: actualizarDispatchOrderItemSchema,
  }),
  controller.updateDispatchOrderItemHandler
);

// DELETE /api/inventario/facturas/:id/items/:itemId - Eliminar un item de una dispatch order
router.delete(
  "/:id/items/:itemId",
  processRequest({
    params: z.intersection(
      getDispatchOrderByIdSchema,
      getDispatchOrderItemByIdSchema
    ),
  }),
  controller.deleteDispatchOrderItemHandler
);

export default router;
