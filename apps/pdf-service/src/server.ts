import "dotenv/config";
import express, { type Request, type Response } from "express";

import { generateFacturaPdf } from "./factura-pdf.js";
import { generateDispatchOrderPdf } from "./dispatch-order-pdf.js";
import { generateStatementPdf } from "./statement-pdf.js";
import { generateLiquidationPdf } from "./liquidation-pdf.js";
import { generatePurchaseOrderPdf } from "./purchase-order-pdf.js";
import { generateProductQualityPdf } from "./product-quality-pdf.js";
import { generatePriceListPdf } from "./price-list-pdf.js";
import {
  dispatchOrderPdfPayloadSchema,
  facturaPdfPayloadSchema,
  liquidationPdfPayloadSchema,
  priceListPdfPayloadSchema,
  productQualityPdfPayloadSchema,
  purchaseOrderPdfPayloadSchema,
  statementPdfPayloadSchema,
} from "./schema.js";
import { requirePdfServiceSecret } from "./validate-secret.js";

const app = express();
app.use(express.json({ limit: "25mb" }));

app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.post(
  "/generate-factura",
  requirePdfServiceSecret,
  async (req: Request, res: Response) => {
    const parsed = facturaPdfPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        details: parsed.error.flatten(),
        error: "Invalid payload",
      });
      return;
    }

    try {
      const pdfBuffer = await generateFacturaPdf(parsed.data);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="invoice-${parsed.data.invoice.number}.pdf"`,
      );
      res.send(pdfBuffer);
    } catch (err) {
      console.error("Factura PDF generation failed:", err);
      res.status(500).json({
        error: "Failed to generate PDF",
        message: err instanceof Error ? err.message : "Unknown error",
      });
    }
  },
);

app.post(
  "/generate-dispatch-order",
  requirePdfServiceSecret,
  async (req: Request, res: Response) => {
    const parsed = dispatchOrderPdfPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        details: parsed.error.flatten(),
        error: "Invalid payload",
      });
      return;
    }

    try {
      const pdfBuffer = await generateDispatchOrderPdf(parsed.data);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="dispatch-order-${parsed.data.dispatchOrderNumber}.pdf"`,
      );
      res.send(pdfBuffer);
    } catch (err) {
      console.error("Dispatch order PDF generation failed:", err);
      res.status(500).json({
        error: "Failed to generate PDF",
        message: err instanceof Error ? err.message : "Unknown error",
      });
    }
  },
);

app.post(
  "/generate-purchase-order",
  requirePdfServiceSecret,
  async (req: Request, res: Response) => {
    const parsed = purchaseOrderPdfPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        details: parsed.error.flatten(),
        error: "Invalid payload",
      });
      return;
    }

    try {
      const pdfBuffer = await generatePurchaseOrderPdf(parsed.data);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="purchase-order-${parsed.data.purchaseOrderNumber}.pdf"`,
      );
      res.send(pdfBuffer);
    } catch (err) {
      console.error("Purchase order PDF generation failed:", err);
      res.status(500).json({
        error: "Failed to generate PDF",
        message: err instanceof Error ? err.message : "Unknown error",
      });
    }
  },
);

app.post(
  "/generate-statement",
  requirePdfServiceSecret,
  async (req: Request, res: Response) => {
    const parsed = statementPdfPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        details: parsed.error.flatten(),
        error: "Invalid payload",
      });
      return;
    }

    try {
      const pdfBuffer = await generateStatementPdf(parsed.data);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="statement-${parsed.data.clientName}.pdf"`,
      );
      res.send(pdfBuffer);
    } catch (err) {
      console.error("Statement PDF generation failed:", err);
      res.status(500).json({
        error: "Failed to generate PDF",
        message: err instanceof Error ? err.message : "Unknown error",
      });
    }
  },
);

app.post(
  "/generate-liquidation",
  requirePdfServiceSecret,
  async (req: Request, res: Response) => {
    const parsed = liquidationPdfPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        details: parsed.error.flatten(),
        error: "Invalid payload",
      });
      return;
    }

    try {
      const pdfBuffer = await generateLiquidationPdf(parsed.data);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="liquidation-${parsed.data.purchaseOrderNumber}.pdf"`,
      );
      res.send(pdfBuffer);
    } catch (err) {
      console.error("Liquidation PDF generation failed:", err);
      res.status(500).json({
        error: "Failed to generate PDF",
        message: err instanceof Error ? err.message : "Unknown error",
      });
    }
  },
);

app.post(
  "/generate-product-quality",
  requirePdfServiceSecret,
  async (req: Request, res: Response) => {
    const parsed = productQualityPdfPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        details: parsed.error.flatten(),
        error: "Invalid payload",
      });
      return;
    }

    try {
      const pdfBuffer = await generateProductQualityPdf(parsed.data);
      const safeLot = parsed.data.lot.replace(/[^a-zA-Z0-9_-]/g, "-") || "report";
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="product-quality-${safeLot}.pdf"`,
      );
      res.send(pdfBuffer);
    } catch (err) {
      console.error("Product quality PDF generation failed:", err);
      res.status(500).json({
        error: "Failed to generate PDF",
        message: err instanceof Error ? err.message : "Unknown error",
      });
    }
  },
);

app.post(
  "/generate-price-list",
  requirePdfServiceSecret,
  async (req: Request, res: Response) => {
    const parsed = priceListPdfPayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        details: parsed.error.flatten(),
        error: "Invalid payload",
      });
      return;
    }

    try {
      const pdfBuffer = await generatePriceListPdf(parsed.data);
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="price-list.pdf"`,
      );
      res.send(pdfBuffer);
    } catch (err) {
      console.error("Price list PDF generation failed:", err);
      res.status(500).json({
        error: "Failed to generate PDF",
        message: err instanceof Error ? err.message : "Unknown error",
      });
    }
  },
);

const portNum = Number(process.env.PORT);
const PORT = Number.isFinite(portNum) ? portNum : 4001;

app.listen(PORT, () => {
  console.log(`PDF service listening on port ${String(PORT)}`);
});
