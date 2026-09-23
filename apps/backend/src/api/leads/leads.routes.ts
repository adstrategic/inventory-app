import { Router } from "express";
import { processRequest } from "zod-express-middleware";
import * as controller from "./leads.controller.js";
import {
  createLeadSchema,
  leadIdParamsSchema,
  updateLeadSchema,
} from "./leads.validator.js";

const router: Router = Router();

// GET /api/inventario/leads
router.get("/", controller.listLeadsHandler);

// POST /api/inventario/leads
router.post(
  "/",
  processRequest({ body: createLeadSchema }),
  controller.createLeadHandler,
);

// PATCH /api/inventario/leads/:id
router.patch(
  "/:id",
  processRequest({ params: leadIdParamsSchema, body: updateLeadSchema }),
  controller.updateLeadHandler,
);

// DELETE /api/inventario/leads/:id
router.delete(
  "/:id",
  processRequest({ params: leadIdParamsSchema }),
  controller.deleteLeadHandler,
);

export default router;
