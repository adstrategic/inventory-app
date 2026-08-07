import type { PurchaseOrderPdfPayload } from "./schema.js";
import { renderHtmlToPdfBuffer } from "./render-pdf.js";
import { buildPurchaseOrderHtml } from "./purchase-order-html.js";

export async function generatePurchaseOrderPdf(
  payload: PurchaseOrderPdfPayload,
): Promise<Buffer> {
  const html = buildPurchaseOrderHtml(payload);
  return renderHtmlToPdfBuffer(html, { documentType: "purchase-order" });
}
