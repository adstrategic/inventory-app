import { Router } from "express";
import { processRequest } from "zod-express-middleware";
import * as controller from "./product-quality.controller.js";
import {
  downloadProductQualitySchema,
  sendProductQualitySchema,
} from "./product-quality.validator.js";

const router: Router = Router();

// POST /api/inventario/product-quality/download - Generate and download PDF
router.post(
  "/download",
  processRequest({ body: downloadProductQualitySchema }),
  controller.downloadHandler,
);

// POST /api/inventario/product-quality/send - Generate PDF and email recipients
router.post(
  "/send",
  processRequest({ body: sendProductQualitySchema }),
  controller.sendHandler,
);

export default router;
