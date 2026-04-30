import { Router } from "express";
import * as controller from "./documents.controller.js";
import {
  listDocumentsByTypeParamsSchema,
  listDocumentsByTypeQuerySchema,
  listDocumentsForDocumentSchema,
  getDocumentByIdSchema,
  getDocumentDownloadQuerySchema,
  uploadDocumentSchema,
} from "./documents.validator.js";
import { processRequest } from "zod-express-middleware";
import { uploadMultiple } from "../../middleware/upload.middleware.js";

const router: Router = Router();

// GET /api/inventario/documents/:type - Listar documentos agrupados por tipo
router.get(
  "/:type",
  processRequest({
    params: listDocumentsByTypeParamsSchema,
    query: listDocumentsByTypeQuerySchema,
  }),
  controller.listDocumentsByTypeHandler,
);

// GET /api/inventario/documents/:documentId/download - Obtener URL firmada para descargar documento
router.get(
  "/:documentId/download",
  processRequest({
    params: getDocumentByIdSchema,
    query: getDocumentDownloadQuerySchema,
  }),
  controller.getDocumentDownloadUrlHandler,
);

// GET /api/inventario/documents/:type/:sequence - Listar documentos de un documento específico
router.get(
  "/:type/:sequence",
  processRequest({ params: listDocumentsForDocumentSchema }),
  controller.listDocumentsForDocumentHandler,
);

// POST /api/inventario/documents/:type/:sequence - Subir documentos
router.post(
  "/:type/:sequence",
  uploadMultiple as any,
  processRequest({ params: uploadDocumentSchema }),
  controller.uploadDocumentHandler,
);

export default router;
