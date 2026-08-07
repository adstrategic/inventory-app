import { Router } from "express";
import { processRequest } from "zod-express-middleware";
import {
  getBillingDashboardHandler,
  getInventoryDashboardHandler,
  getPayablesDashboardHandler,
  getQuickInfoInventoryHandler,
  getQuickInfoOverviewHandler,
  getQuickInfoPayablesHandler,
  getQuickInfoReceivablesHandler,
  getQuickInfoSalesHandler,
} from "./dashboard.controller.js";
import {
  billingDashboardQuerySchema,
  dashboardQuerySchema,
  payablesDashboardQuerySchema,
  quickInfoInventoryQuerySchema,
  quickInfoOverviewQuerySchema,
  quickInfoPayablesQuerySchema,
  quickInfoReceivablesQuerySchema,
  quickInfoSalesQuerySchema,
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

router.get(
  "/payables",
  processRequest({ query: payablesDashboardQuerySchema }),
  getPayablesDashboardHandler,
);

// Quick Info — one route per tab so a tab only pays for its own queries.
router.get(
  "/quick-info/overview",
  processRequest({ query: quickInfoOverviewQuerySchema }),
  getQuickInfoOverviewHandler,
);

router.get(
  "/quick-info/receivables",
  processRequest({ query: quickInfoReceivablesQuerySchema }),
  getQuickInfoReceivablesHandler,
);

router.get(
  "/quick-info/payables",
  processRequest({ query: quickInfoPayablesQuerySchema }),
  getQuickInfoPayablesHandler,
);

router.get(
  "/quick-info/inventory",
  processRequest({ query: quickInfoInventoryQuerySchema }),
  getQuickInfoInventoryHandler,
);

router.get(
  "/quick-info/sales",
  processRequest({ query: quickInfoSalesQuerySchema }),
  getQuickInfoSalesHandler,
);

export default router;
