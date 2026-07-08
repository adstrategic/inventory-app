import { fileURLToPath } from "node:url";
import fs from "fs";
import path from "node:path";
import { getPurchaseOrderBySecuencia } from "../purchase-order.service.js";
import type { DispatchOrderPdfPayload } from "../../../pdf/pdf-contracts.js";
import { requestDispatchOrderPdf } from "../../../pdf/pdf-service.client.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
}

function getLogoDataUrl(): string {
  const logoPath = path.join(__dirname, "../../../assets/logo-cima.png");
  const logoBase64 = fs.readFileSync(logoPath).toString("base64");
  return `data:image/png;base64,${logoBase64}`;
}

/**
 * Builds the PDF payload for a purchase order. For now it reuses the dispatch
 * order PDF design / microservice endpoint (mapping the PO into that shape).
 */
export async function buildPurchaseOrderPdfPayload(
  secuencia: number,
  organizationId: string,
): Promise<DispatchOrderPdfPayload> {
  const purchaseOrder = await getPurchaseOrderBySecuencia(
    secuencia,
    organizationId,
  );

  if (!purchaseOrder.purchaseOrderU || purchaseOrder.purchaseOrderU.length === 0) {
    throw new Error("Purchase order has no items");
  }

  const ciudad = purchaseOrder.ciudad;
  const cityInfo = ciudad
    ? `${ciudad.nombre}, ${ciudad.estado.nombre}, ${ciudad.estado.pais.nombre}`
    : "";

  const totalQuantity = purchaseOrder.purchaseOrderU.reduce(
    (sum, item) => sum + Number(item.POUCantidad ?? 0),
    0,
  );

  return {
    cityInfo,
    company: { logoDataUrl: getLogoDataUrl() },
    dispatchOrderNumber: String(purchaseOrder.POGNro),
    issueDate: formatDate(purchaseOrder.POGFechaCreado),
    items: purchaseOrder.purchaseOrderU.map((item) => ({
      lot: "N/A",
      product: item.invcaruni?.CKDescripcion || item.POUDescripcion || "N/A",
      quantity: Number(item.POUCantidad ?? 0),
      totalWeightKg: 0,
    })),
    pacaTerms: "",
    pickUpAddress: purchaseOrder.mproved?.MPDireccion || "",
    ...(purchaseOrder.POGNroReferencia
      ? { purchaseOrderRef: purchaseOrder.POGNroReferencia }
      : {}),
    totalQuantity,
    totalWeightKg: 0,
    vendorName: purchaseOrder.mproved?.MPDescripcion || "N/A",
  };
}

export async function generatePurchaseOrderPDF(
  secuencia: number,
  organizationId: string,
): Promise<Buffer> {
  const payload = await buildPurchaseOrderPdfPayload(secuencia, organizationId);
  return requestDispatchOrderPdf(payload);
}
