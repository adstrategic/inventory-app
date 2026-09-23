import type { Response } from "express";
import type { TypedRequest } from "zod-express-middleware";
import { getContext } from "../../middleware/context.middleware.js";
import {
  getLeadGenTestEmail,
  sendPriceListEmail,
} from "./lead-generation-email.service.js";
import * as service from "./lead-generation.service.js";
import {
  saveLeadGenCatalogSchema,
  sendPriceListSchema,
} from "./lead-generation.validator.js";

export const getCatalogHandler = async (
  _req: TypedRequest<any, any, any>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(_req);
    const items = await service.getCatalog(organizationId);
    res.status(200).json({ data: items });
  } catch (error: any) {
    res.status(500).json({ message: "Internal server error." });
  }
};

export const saveCatalogHandler = async (
  req: TypedRequest<any, any, typeof saveLeadGenCatalogSchema>,
  res: Response,
) => {
  try {
    const { organizationId, usuario } = getContext(req);
    const items = await service.saveCatalog(
      req.body.items,
      organizationId,
      usuario,
    );
    res.status(200).json({ data: items });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const sendPriceListHandler = async (
  req: TypedRequest<any, any, typeof sendPriceListSchema>,
  res: Response,
) => {
  try {
    const to = getLeadGenTestEmail();
    await sendPriceListEmail({
      to,
      items: req.body.items,
    });
    res.status(202).json({
      message: "Price list email queued for delivery.",
      to,
    });
  } catch (error: any) {
    res.status(500).json({
      message: error?.message || "Failed to send price list email.",
    });
  }
};
