import { Router } from "express";
import { processRequest } from "zod-express-middleware";
import {
  getBillingDashboardHandler,
  getInventoryDashboardHandler,
} from "./dashboard.controller.js";
import {
  billingDashboardQuerySchema,
  dashboardQuerySchema,
} from "./dashboard.validator.js";

const router: Router = Router();

router.get(
  "/",
  processRequest({ query: dashboardQuerySchema }),
  getInventoryDashboardHandler,
);

router.get(
  "/billing",
  processRequest({ query: billingDashboardQuerySchema }),
  getBillingDashboardHandler,
);

export default router;
