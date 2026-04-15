import type { FacturaPdfPayload } from "./schema.js";
import { buildFacturaHtml } from "./factura-html.js";
import { renderHtmlToPdfBuffer } from "./render-pdf.js";

export async function generateFacturaPdf(
  payload: FacturaPdfPayload,
): Promise<Buffer> {
  const html = buildFacturaHtml(payload);
  return renderHtmlToPdfBuffer(html, { documentType: "factura" });
}
