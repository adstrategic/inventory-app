import type { LiquidationPdfPayload } from "./schema.js";
import { renderHtmlToPdfBuffer } from "./render-pdf.js";
import { buildLiquidationHtml } from "./liquidation-html.js";

export async function generateLiquidationPdf(
  payload: LiquidationPdfPayload,
): Promise<Buffer> {
  const html = buildLiquidationHtml(payload);
  return renderHtmlToPdfBuffer(html, { documentType: "liquidation" });
}
