import type { Response } from "express";
import type { TypedRequest } from "zod-express-middleware";
import { generateProductQualityPdfBuffer } from "./product-quality-pdf.service.js";
import { sendProductQualityEmail } from "./product-quality-email.service.js";
import {
  downloadProductQualitySchema,
  sendProductQualitySchema,
} from "./product-quality.validator.js";

function safeFilename(lot: string): string {
  const safe = lot.replace(/[^a-zA-Z0-9_-]/g, "-") || "report";
  return `product-quality-${safe}.pdf`;
}

export const downloadHandler = async (
  req: TypedRequest<any, any, typeof downloadProductQualitySchema>,
  res: Response,
) => {
  try {
    const pdfBuffer = await generateProductQualityPdfBuffer(req.body);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${safeFilename(req.body.lot)}"`,
    );
    res.send(pdfBuffer);
  } catch (error: any) {
    console.error("Product quality PDF download failed:", error);
    res.status(500).json({
      message: error?.message || "Failed to generate product quality PDF.",
    });
  }
};

export const sendHandler = async (
  req: TypedRequest<any, any, typeof sendProductQualitySchema>,
  res: Response,
) => {
  try {
    const { recipients, ...report } = req.body;
    const pdfBuffer = await generateProductQualityPdfBuffer(report);
    await sendProductQualityEmail({
      to: recipients,
      product: report.product,
      lot: report.lot,
      date: report.date,
      pdfBuffer,
    });
    res.status(202).json({
      message: "Product quality report emailed.",
      to: recipients,
    });
  } catch (error: any) {
    console.error("Product quality send failed:", error);
    res.status(500).json({
      message: error?.message || "Failed to send product quality report.",
    });
  }
};
