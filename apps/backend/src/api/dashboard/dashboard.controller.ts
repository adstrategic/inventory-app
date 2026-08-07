import type { Response } from "express";
import type { TypedRequest } from "zod-express-middleware";
import { getContext } from "../../middleware/context.middleware.js";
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
import {
  getBillingDashboard,
  getInventoryDashboard,
  getPayablesDashboard,
} from "./dashboard.service.js";
import { getQuickInfoOverview } from "./quick-info/overview.service.js";
import { getQuickInfoReceivables } from "./quick-info/receivables.service.js";
import { getQuickInfoPayables } from "./quick-info/payables.service.js";
import { getQuickInfoInventory } from "./quick-info/inventory.service.js";
import { getQuickInfoSales } from "./quick-info/sales.service.js";

export const getInventoryDashboardHandler = async (
  req: TypedRequest<any, typeof dashboardQuerySchema, any>,
  res: Response,
) => {
  try {
    const { organizationId, mes, ano } = getContext(req);
    const query = dashboardQuerySchema.parse(req.query);

    const data = await getInventoryDashboard({
      ...query,
      organizationId,
      mes,
      ano,
    });

    res.status(200).json(data);
  } catch (error: any) {
    console.error("Error in getInventoryDashboardHandler:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getBillingDashboardHandler = async (
  req: TypedRequest<any, typeof billingDashboardQuerySchema, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const query = billingDashboardQuerySchema.parse(req.query);

    const data = await getBillingDashboard({
      ...query,
      organizationId,
    });

    res.status(200).json(data);
  } catch (error: any) {
    console.error("Error in getBillingDashboardHandler:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getPayablesDashboardHandler = async (
  req: TypedRequest<any, typeof payablesDashboardQuerySchema, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const query = payablesDashboardQuerySchema.parse(req.query);

    const data = await getPayablesDashboard({
      ...query,
      organizationId,
    });

    res.status(200).json(data);
  } catch (error: any) {
    console.error("Error in getPayablesDashboardHandler:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getQuickInfoOverviewHandler = async (
  req: TypedRequest<any, typeof quickInfoOverviewQuerySchema, any>,
  res: Response,
) => {
  try {
    const { organizationId, mes, ano } = getContext(req);
    const query = quickInfoOverviewQuerySchema.parse(req.query);

    const data = await getQuickInfoOverview({ ...query, organizationId, mes, ano });

    res.status(200).json(data);
  } catch (error: any) {
    console.error("Error in getQuickInfoOverviewHandler:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getQuickInfoReceivablesHandler = async (
  req: TypedRequest<any, typeof quickInfoReceivablesQuerySchema, any>,
  res: Response,
) => {
  try {
    const { organizationId, mes, ano } = getContext(req);
    const query = quickInfoReceivablesQuerySchema.parse(req.query);

    const data = await getQuickInfoReceivables({
      ...query,
      organizationId,
      mes,
      ano,
    });

    res.status(200).json(data);
  } catch (error: any) {
    console.error("Error in getQuickInfoReceivablesHandler:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getQuickInfoPayablesHandler = async (
  req: TypedRequest<any, typeof quickInfoPayablesQuerySchema, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const query = quickInfoPayablesQuerySchema.parse(req.query);

    const data = await getQuickInfoPayables({ ...query, organizationId });

    res.status(200).json(data);
  } catch (error: any) {
    console.error("Error in getQuickInfoPayablesHandler:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getQuickInfoInventoryHandler = async (
  req: TypedRequest<any, typeof quickInfoInventoryQuerySchema, any>,
  res: Response,
) => {
  try {
    const { organizationId, mes, ano } = getContext(req);
    const query = quickInfoInventoryQuerySchema.parse(req.query);

    const data = await getQuickInfoInventory({
      ...query,
      organizationId,
      mes,
      ano,
    });

    res.status(200).json(data);
  } catch (error: any) {
    console.error("Error in getQuickInfoInventoryHandler:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getQuickInfoSalesHandler = async (
  req: TypedRequest<any, typeof quickInfoSalesQuerySchema, any>,
  res: Response,
) => {
  try {
    const { organizationId, mes, ano } = getContext(req);
    const query = quickInfoSalesQuerySchema.parse(req.query);

    const data = await getQuickInfoSales({ ...query, organizationId, mes, ano });

    res.status(200).json(data);
  } catch (error: any) {
    console.error("Error in getQuickInfoSalesHandler:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
