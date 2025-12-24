import { Router } from "express";
import * as controller from "./saldos-facturas.controller";
import {
  actualizarSaldosFacturaSchema,
  listSaldosFacturasSchema,
  getFacturaByIdSchema,
  getFacturaBySecuenciaSchema,
  crearSaldosFacturaHeaderSchema,
  agregarSaldosFacturaItemSchema,
  actualizarSaldosFacturaItemSchema,
  getFacturaItemByIdSchema,
} from "./saldos-facturas.validator";
import { getDocumentByIdSchema } from "../documents/documents.validator";
import { processRequest } from "zod-express-middleware";
import { uploadMultiple } from "../../middleware/upload.middleware";
import z from "zod";
import asyncHandler from "../../middleware/async-handler";

const router = Router();

// GET /api/inventario/facturas - Listar todas las facturas
router.get(
  "/",
  processRequest({ query: listSaldosFacturasSchema }),
  asyncHandler(controller.listSaldosFacturasHandler)
);

// GET /api/inventario/facturas/siguiente-numero - Obtener el siguiente número de factura
router.get("/siguiente-numero", controller.getSiguienteNumeroFacturaHandler);

// GET /api/inventario/facturas/:secuencia - Obtener una factura por su secuencia
router.get(
  "/:secuencia",
  processRequest({ params: getFacturaBySecuenciaSchema }),
  asyncHandler(controller.getSaldosFacturaBySecuenciaHandler)
);

// PUT /api/inventario/facturas/:id - Actualizar una factura en estado DRAFT
// NOTA: Esta ruta está deshabilitada. Usar los endpoints de items individuales en su lugar.
router.put(
  "/:id",
  processRequest({
    params: getFacturaByIdSchema,
    body: actualizarSaldosFacturaSchema,
  }),
  asyncHandler(controller.updateSaldosFacturaHandler)
);

// GET /api/inventario/facturas/:secuencia/documents - Listar documentos de una factura
router.get(
  "/:secuencia/documents",
  processRequest({ params: getFacturaBySecuenciaSchema }),
  asyncHandler(controller.listFacturaDocumentsHandler)
);

// GET /api/inventario/facturas/documents/:documentId/download - Obtener URL firmada para descargar documento
router.get(
  "/documents/:documentId/download",
  processRequest({ params: getDocumentByIdSchema }),
  asyncHandler(controller.getDocumentDownloadUrlHandler)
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
  processRequest({ params: getFacturaByIdSchema }),
  asyncHandler(controller.deleteSaldosFacturaHandler)
);

// ===== NUEVAS RUTAS PARA PERSISTENCIA EN TIEMPO REAL =====

// POST /api/inventario/facturas/headers - Crear solo el encabezado de una factura
router.post(
  "/headers",
  processRequest({ body: crearSaldosFacturaHeaderSchema }),
  asyncHandler(controller.createSaldosFacturaHeaderHandler)
);

// POST /api/inventario/facturas/:id/items - Agregar un item a una factura
router.post(
  "/:id/items",
  processRequest({
    params: getFacturaByIdSchema,
    body: agregarSaldosFacturaItemSchema,
  }),
  asyncHandler(controller.addSaldosFacturaItemHandler)
);

// PUT /api/inventario/facturas/:id/items/:itemId - Actualizar un item completo
router.put(
  "/:id/items/:itemId",
  processRequest({
    params: z.intersection(getFacturaByIdSchema, getFacturaItemByIdSchema),
    body: actualizarSaldosFacturaItemSchema,
  }),
  asyncHandler(controller.updateSaldosFacturaItemHandler)
);

// DELETE /api/inventario/facturas/:id/items/:itemId - Eliminar un item de una factura
router.delete(
  "/:id/items/:itemId",
  processRequest({
    params: z.intersection(getFacturaByIdSchema, getFacturaItemByIdSchema),
  }),
  asyncHandler(controller.deleteSaldosFacturaItemHandler)
);

// GET /api/inventario/facturas/:secuencia/movimientos-salida - Obtener movimientos de salida
// Nota: Esta ruta se mantiene para uso futuro
// router.get(
//   "/:secuencia/movimientos-salida",
//   processRequest({ params: getFacturaBySecuenciaSchema }),
//   controller.obtenerMovimientosSalidaHandler
// );

export default router;
