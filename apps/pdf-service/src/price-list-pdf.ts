import type { PriceListPdfPayload } from "./schema.js";
import { buildPriceListHtml } from "./price-list-html.js";
import { renderHtmlToPdfBuffer } from "./render-pdf.js";

export async function generatePriceListPdf(
  payload: PriceListPdfPayload,
): Promise<Buffer> {
  const html = buildPriceListHtml(payload);
  return renderHtmlToPdfBuffer(html, { documentType: "price-list" });
}
