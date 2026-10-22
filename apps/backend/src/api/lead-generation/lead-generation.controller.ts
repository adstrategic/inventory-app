import type { Response } from "express";
import type { TypedRequest } from "zod-express-middleware";
import { getContext } from "../../middleware/context.middleware.js";
import { toDateStringInTimezone } from "../../utils/business-dates.js";
import {
  resolveLeadGenRecipients,
  sendPriceListEmail,
} from "./lead-generation-email.service.js";
import { generatePriceListPdfBuffer } from "./price-list-pdf.service.js";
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

export const downloadPriceListHandler = async (
  req: TypedRequest<any, any, typeof sendPriceListSchema>,
  res: Response,
) => {
  try {
    const pdfBuffer = await generatePriceListPdfBuffer({
      items: req.body.items,
    });
    const filename = `cima-price-list-${toDateStringInTimezone(new Date())}.pdf`;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.send(pdfBuffer);
  } catch (error: any) {
    console.error("Price list PDF download failed:", error);
    res.status(500).json({
      message: error?.message || "Failed to generate price list PDF.",
    });
  }
};

export const sendPriceListHandler = async (
  req: TypedRequest<any, any, typeof sendPriceListSchema>,
  res: Response,
) => {
  try {
    const { organizationId } = getContext(req);
    const { mode, recipients } = await resolveLeadGenRecipients(organizationId);
    const result = await sendPriceListEmail({
      to: recipients,
      items: req.body.items,
    });
    res.status(202).json({
      message: "Price list email queued for delivery.",
      mode,
      recipients,
      sent: result.sent,
      errors: result.errors,
      // Kept for older frontend toasts
      to:
        mode === "test"
          ? recipients[0]
          : `${result.sent} active lead${result.sent === 1 ? "" : "s"}`,
    });
  } catch (error: any) {
    res.status(500).json({
      message: error?.message || "Failed to send price list email.",
    });
  }
};
