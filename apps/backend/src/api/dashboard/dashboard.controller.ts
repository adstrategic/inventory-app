import type { Response } from "express";
import type { TypedRequest } from "zod-express-middleware";
import { getContext } from "../../middleware/context.middleware.js";
import {
  billingDashboardQuerySchema,
  dashboardQuerySchema,
} from "./dashboard.validator.js";
import { getBillingDashboard, getInventoryDashboard } from "./dashboard.service.js";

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
