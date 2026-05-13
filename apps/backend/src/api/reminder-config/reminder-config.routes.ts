import { Router } from "express";
import { processRequest } from "zod-express-middleware";
import asyncHandler from "../../middleware/async-handler.js";
import { requirePermission } from "../../middleware/authMiddleware.js";
import * as controller from "./reminder-config.controller.js";
import { updateReminderConfigSchema } from "./reminder-config.validator.js";

const router: Router = Router();

router.get(
  "/",
  requirePermission({ invoice: ["read"] }) as any,
  asyncHandler(controller.getReminderConfigHandler),
);

router.patch(
  "/",
  requirePermission({ invoice: ["update"] }) as any,
  processRequest({ body: updateReminderConfigSchema }),
  asyncHandler(controller.updateReminderConfigHandler),
);

export default router;
