import { RequestHandler, Router } from "express";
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
  actualizarCantidadDevueltaSchema,
  getItemsDisponiblesDevolucionSchema,
  crearDevolucionesSchema,
  anularDispatchOrderSchema,
} from "./dispatch-order.validator";
import { processRequest } from "zod-express-middleware";
import { uploadMultiple } from "../../middleware/upload.middleware";
import { keycloak } from "../../middleware/auth.middleware";
import z from "zod";
import { getDocumentByIdSchema } from "../documents/documents.validator";

const router = Router();

// GET /api/inventario/dispatch-orders - Listar todas las dispatch-orders
router.get(
  "/",
  keycloak.enforcer(["dispatch-order:read"]) as any,
  processRequest({ query: listDispatchOrdersSchema }),
  controller.listDispatchOrdersHandler
);

// GET /api/inventario/dispatch-orders/:secuencia - Obtener una factura por su secuencia
router.get(
  "/:secuencia",
  keycloak.enforcer(["dispatch-order:read"]) as any,
  processRequest({ params: getDispatchOrderBySecuenciaSchema }),
  controller.getDispatchOrderBySecuenciaHandler
);

// POST /api/inventario/dispatch-orders - Crear una nueva factura en estado DRAFT
router.post(
  "/",
  keycloak.enforcer(["dispatch-order:create"]) as any,
  processRequest({ body: crearDispatchOrderSchema }),
  controller.createDispatchOrderHandler
);

// PUT /api/inventario/dispatch-orders/:id - Actualizar una factura en estado DRAFT
// NOTA: Esta ruta está deshabilitada. Usar los endpoints de items individuales en su lugar.
router.put(
  "/:id",
  keycloak.enforcer(["dispatch-order:update"]) as any,
  processRequest({
    params: getDispatchOrderByIdSchema,
    body: actualizarDispatchOrderSchema,
  }),
  controller.updateDispatchOrderHandler
);

// PATCH /api/inventario/dispatch-orders/:id/emit - Emitir una factura (cambiar estado a EMITTED)
router.patch(
  "/:id/emit",
  keycloak.enforcer(["dispatch-order:emit"]) as any,
  processRequest({ params: getDispatchOrderByIdSchema }),
  controller.emitDispatchOrderHandler
);

// POST /api/inventario/dispatch-orders/:secuencia/dispatch - Despachar una factura (EMITTED -> DISPATCHED) con documentos
router.post(
  "/:secuencia/dispatch",
  keycloak.enforcer(["dispatch-order:dispatch"]) as any,
  uploadMultiple as any,
  processRequest({ params: getDispatchOrderBySecuenciaSchema }),
  controller.dispatchOrderHandler
);

// GET /api/inventario/dispatch-orders/:id/documents - Listar documentos de una dispatch order
router.get(
  "/:secuencia/documents",
  keycloak.enforcer(["dispatch-order:read"]) as any,
  processRequest({ params: getDispatchOrderBySecuenciaSchema }),
  controller.listDispatchOrderDocumentsHandler
);

// GET /api/inventario/dispatch-orders/documents/:documentId/download - Obtener URL firmada para descargar documento
router.get(
  "/documents/:documentId/download",
  keycloak.enforcer(["dispatch-order:read"]) as any,
  processRequest({ params: getDocumentByIdSchema }),
  controller.getDocumentDownloadUrlHandler
);

// DELETE /api/inventario/dispatch-orders/documents/:documentId - Eliminar un documento
router.delete(
  "/documents/:documentId",
  keycloak.enforcer(["dispatch-order:delete"]) as any,
  processRequest({ params: getDocumentByIdSchema }),
  controller.deleteDocumentHandler
);

// DELETE /api/inventario/dispatch-orders/:id - Eliminar una factura en estado DRAFT
router.delete(
  "/:id",
  keycloak.enforcer(["dispatch-order:delete"]) as any,
  processRequest({ params: getDispatchOrderByIdSchema }),
  controller.deleteDispatchOrderHandler
);

// ===== NUEVAS RUTAS PARA PERSISTENCIA EN TIEMPO REAL =====

// POST /api/inventario/dispatch-orders/headers - Crear solo el encabezado de una dispatch order
router.post(
  "/headers",
  keycloak.enforcer(["dispatch-order:create"]),
  processRequest({ body: crearDispatchOrderHeaderSchema }),
  controller.createDispatchOrderHeaderHandler
);

// POST /api/inventario/dispatch-orders/:id/items - Agregar un item a una dispatch order
router.post(
  "/:id/items",
  keycloak.enforcer(["dispatch-order:create"]) as any,
  processRequest({
    params: getDispatchOrderByIdSchema,
    body: agregarDispatchOrderItemSchema,
  }),
  controller.addDispatchOrderItemHandler
);

// PUT /api/inventario/dispatch-orders/:id/items/:itemId - Actualizar un item completo
router.put(
  "/:id/items/:itemId",
  keycloak.enforcer(["dispatch-order:update"]) as any,
  processRequest({
    params: z.intersection(
      getDispatchOrderByIdSchema,
      getDispatchOrderItemByIdSchema
    ),
    body: actualizarDispatchOrderItemSchema,
  }),
  controller.updateDispatchOrderItemHandler
);

// DELETE /api/inventario/dispatch-orders/:id/items/:itemId - Eliminar un item de una dispatch order
router.delete(
  "/:id/items/:itemId",
  keycloak.enforcer(["dispatch-order:delete"]) as any,
  processRequest({
    params: z.intersection(
      getDispatchOrderByIdSchema,
      getDispatchOrderItemByIdSchema
    ),
  }),
  controller.deleteDispatchOrderItemHandler
);

// PATCH /api/inventario/dispatch-orders/:secuencia/items/:itemId/cantidad-devuelta - Actualizar cantidad devuelta (temporal para tiempo real)
router.patch(
  "/:secuencia/items/:itemId/cantidad-devuelta",
  keycloak.enforcer(["dispatch-order:update"]) as any,
  processRequest({
    params: z.intersection(
      getDispatchOrderBySecuenciaSchema,
      getDispatchOrderItemByIdSchema
    ),
    body: actualizarCantidadDevueltaSchema,
  }),
  controller.updateCantidadDevueltaHandler
);

// GET /api/inventario/dispatch-orders/:secuencia/movimientos-salida - Obtener movimientos de salida
router.get(
  "/:secuencia/movimientos-salida",
  keycloak.enforcer(["dispatch-order:read"]) as any,
  processRequest({ params: getDispatchOrderBySecuenciaSchema }),
  controller.obtenerMovimientosSalidaHandler
);

// GET /api/inventario/dispatch-orders/:secuencia/pdf - Generar y descargar PDF de dispatch order
router.get(
  "/:secuencia/pdf",
  keycloak.enforcer(["dispatch-order:read"]) as any,
  processRequest({ params: getDispatchOrderBySecuenciaSchema }),
  controller.generatePDFHandler
);

// GET /api/inventario/dispatch-orders/:secuencia/devoluciones/items-disponibles - Obtener items disponibles para devolución
router.get(
  "/:secuencia/devoluciones/items-disponibles",
  keycloak.enforcer(["dispatch-order:read"]) as any,
  processRequest({ params: getItemsDisponiblesDevolucionSchema }),
  controller.obtenerItemsDisponiblesDevolucionHandler
);

// POST /api/inventario/dispatch-orders/:secuencia/devoluciones - Crear devoluciones
router.post(
  "/:secuencia/devoluciones",
  keycloak.enforcer(["dispatch-order:create"]) as any,
  processRequest({
    params: getDispatchOrderBySecuenciaSchema,
    body: crearDevolucionesSchema,
  }),
  controller.crearDevolucionesHandler
);

// PATCH /api/inventario/dispatch-orders/:secuencia/anular - Anular dispatch order
router.patch(
  "/:secuencia/anular",
  keycloak.enforcer(["dispatch-order:update"]) as any,
  processRequest({
    params: getDispatchOrderBySecuenciaSchema,
    body: anularDispatchOrderSchema,
  }),
  controller.anularDispatchOrderHandler
);

export default router;
