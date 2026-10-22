import { Router } from "express";
import { processRequest } from "zod-express-middleware";
import * as controller from "./lead-generation.controller.js";
import {
  saveLeadGenCatalogSchema,
  sendPriceListSchema,
} from "./lead-generation.validator.js";

const router: Router = Router();

// GET /api/inventario/lead-generation - Load the org's lead-generation catalog
router.get("/", controller.getCatalogHandler);

// PUT /api/inventario/lead-generation - Replace the org's lead-generation catalog
router.put(
  "/",
  processRequest({ body: saveLeadGenCatalogSchema }),
  controller.saveCatalogHandler,
);

// POST /api/inventario/lead-generation/send-price-list - Send current catalog prices (test recipient)
router.post(
  "/send-price-list",
  processRequest({ body: sendPriceListSchema }),
  controller.sendPriceListHandler,
);

// POST /api/inventario/lead-generation/download-price-list - Download current catalog prices as PDF
router.post(
  "/download-price-list",
  processRequest({ body: sendPriceListSchema }),
  controller.downloadPriceListHandler,
);

export default router;
