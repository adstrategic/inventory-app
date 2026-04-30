import { Router } from "express";
import * as controller from "./saldos-facturas.controller.js";
import {
  actualizarSaldosFacturaSchema,
  listSaldosFacturasSchema,
  getFacturaByIdSchema,
  getFacturaBySecuenciaSchema,
  crearSaldosFacturaHeaderSchema,
  agregarSaldosFacturaItemSchema,
  actualizarSaldosFacturaItemSchema,
  getFacturaItemByIdSchema,
} from "./saldos-facturas.validator.js";
import { getDocumentByIdSchema } from "../documents/documents.validator.js";
import { processRequest } from "zod-express-middleware";
import { uploadMultiple } from "../../middleware/upload.middleware.js";
import z from "zod";
import asyncHandler from "../../middleware/async-handler.js";
import { requirePermission } from "../../middleware/authMiddleware.js";

const router: Router = Router();

// GET /api/inventario/facturas - Listar todas las facturas
router.get(
  "/",
  requirePermission({ invoice: ["read"] }) as any,
  processRequest({ query: listSaldosFacturasSchema }),
  asyncHandler(controller.listSaldosFacturasHandler),
);

// GET /api/inventario/facturas/siguiente-numero - Obtener el siguiente número de factura
router.get(
  "/siguiente-numero",
  requirePermission({ invoice: ["read"] }),
  controller.getSiguienteNumeroFacturaHandler,
);

// GET /api/inventario/facturas/:secuencia - Obtener una factura por su secuencia
router.get(
  "/:secuencia",
  requirePermission({ invoice: ["read"] }) as any,
  processRequest({ params: getFacturaBySecuenciaSchema }),
  asyncHandler(controller.getSaldosFacturaBySecuenciaHandler),
);

// PUT /api/inventario/facturas/:id - Actualizar una factura en estado DRAFT
// NOTA: Esta ruta está deshabilitada. Usar los endpoints de items individuales en su lugar.
router.put(
  "/:id",
  requirePermission({ invoice: ["update"] }) as any,
  processRequest({
    params: getFacturaByIdSchema,
    body: actualizarSaldosFacturaSchema,
  }),
  asyncHandler(controller.updateSaldosFacturaHandler),
);

// GET /api/inventario/facturas/:secuencia/documents - Listar documentos de una factura
router.get(
  "/:secuencia/documents",
  requirePermission({ invoice: ["read"] }) as any,
  processRequest({ params: getFacturaBySecuenciaSchema }),
  asyncHandler(controller.listFacturaDocumentsHandler),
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

// DELETE /api/inventario/facturas/:id - Eliminar una factura en estado DRAFT
router.delete(
  "/:id",
  requirePermission({ invoice: ["delete"] }) as any,
  processRequest({ params: getFacturaByIdSchema }),
  asyncHandler(controller.deleteSaldosFacturaHandler),
);

// ===== NUEVAS RUTAS PARA PERSISTENCIA EN TIEMPO REAL =====

// POST /api/inventario/facturas/headers - Crear solo el encabezado de una factura
router.post(
  "/headers",
  requirePermission({ invoice: ["create"] }) as any,
  processRequest({ body: crearSaldosFacturaHeaderSchema }),
  asyncHandler(controller.createSaldosFacturaHeaderHandler),
);

// POST /api/inventario/facturas/:id/items - Agregar un item a una factura
router.post(
  "/:id/items",
  requirePermission({ invoice: ["create"] }) as any,
  processRequest({
    params: getFacturaByIdSchema,
    body: agregarSaldosFacturaItemSchema,
  }),
  asyncHandler(controller.addSaldosFacturaItemHandler),
);

// PUT /api/inventario/facturas/:id/items/:itemId - Actualizar un item completo
router.put(
  "/:id/items/:itemId",
  requirePermission({ invoice: ["update"] }) as any,
  processRequest({
    params: z.intersection(getFacturaByIdSchema, getFacturaItemByIdSchema),
    body: actualizarSaldosFacturaItemSchema,
  }),
  asyncHandler(controller.updateSaldosFacturaItemHandler),
);

// GET /api/inventario/facturas/:secuencia/movimientos-salida - Obtener movimientos de salida
// Nota: Esta ruta se mantiene para uso futuro
// router.get(
//   "/:secuencia/movimientos-salida",
//   processRequest({ params: getFacturaBySecuenciaSchema }),
//   controller.obtenerMovimientosSalidaHandler
// );

export default router;
