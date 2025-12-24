import { Router } from "express";
import * as controller from "./factura.controller";
import {
  crearFacturaSchema,
  listFacturasSchema,
  getFacturaBySecuenciaSchema,
} from "./factura.validator";
import { getDocumentByIdSchema } from "../documents/documents.validator";
import { processRequest } from "zod-express-middleware";
import asyncHandler from "../../middleware/async-handler";

const router = Router();

// GET /api/inventario/facturas - Listar todas las facturas
router.get(
  "/",
  processRequest({ query: listFacturasSchema }),
  asyncHandler(controller.listFacturasHandler)
);
// GET /api/inventario/facturas/:secuencia - Obtener una factura por su secuencia
router.get(
  "/:secuencia",
  processRequest({ params: getFacturaBySecuenciaSchema }),
  asyncHandler(controller.getFacturaBySecuenciaHandler)
);

// POST /api/inventario/facturas - Crear una factura
router.post(
  "/",
  processRequest({ body: crearFacturaSchema }),
  asyncHandler(controller.createFacturaHandler)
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

export default router;
