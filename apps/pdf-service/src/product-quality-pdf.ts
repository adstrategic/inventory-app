import type { ProductQualityPdfPayload } from "./schema.js";
import { buildProductQualityHtml } from "./product-quality-html.js";
import { renderHtmlToPdfBuffer } from "./render-pdf.js";

export async function generateProductQualityPdf(
  payload: ProductQualityPdfPayload,
): Promise<Buffer> {
  const html = buildProductQualityHtml(payload);
  return renderHtmlToPdfBuffer(html, { documentType: "product-quality" });
}
