import { getDispatchOrderBySecuencia } from "../dispatch-order.service.js";
import { fileURLToPath } from "node:url";
import fs from "fs";
import path from "node:path";
import type { DispatchOrderPdfPayload } from "../../../pdf/pdf-contracts.js";
import { requestDispatchOrderPdf } from "../../../pdf/pdf-service.client.js";
import {
  buildClientLines,
  buildWarehouseLines,
  sumPallets,
} from "./build-dispatch-order-lines.js";
import { prisma } from "../../../core/db.js";

// Everything is picked up in Miami for now; it never follows the delivery city.
const PICKUP_CITY = "Miami, Florida, United States";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function getLogoDataUrl(): string {
  const logoPath = path.join(__dirname, "../../../assets/logo-cima.png");
  const logoBase64 = fs.readFileSync(logoPath).toString("base64");
  return `data:image/png;base64,${logoBase64}`;
}

const PACA_TERMS =
  "PACA TERMS APPLY. CIMA PRODUCE INC. Interest at 1.5% per month added to unpaid balance. Interest and attorney’s fees necessary to collect any balance due hereunder shall be considered sums owing in connection with this transaction under the PACA trust. The perishable agricultural commodities listed on this invoice are sold subject to the statutory trust authorized by Section 5 (c) of the Perishable Agricultural Commodities Act, 1930 (7 U.S.C 499e(c)). The seller of these commodities retains a trust claim over these commodities, all inventories of food or other products derived from these commodities, and any receivables or proceeds from the sale of these commodities until full payment is received. All transactions are condition only, no grade contracts and PACA good delivery standards apply, unless a grade is specifically stated. No claims will be honored unless the Buyer notifies Cima Produce Inc. of the claim no later than 24 hours after arrival. All prices are subject to change and availability. All produce is sold FOB Good Delivery.";

/**
 * Which copy of the dispatch order to produce.
 *
 * - `warehouse` — internal. One row per line, showing the real product to pick, annotated
 *   with the description it will be dispatched under.
 * - `client` — external. Rows resolving to the same effective product are merged, and the
 *   payload never contains the real product name of a substituted line at all.
 */
export type DispatchOrderPdfVariant = "warehouse" | "client";

export async function buildDispatchOrderPdfPayload(
  secuencia: number,
  organizationId: string,
  variant: DispatchOrderPdfVariant = "warehouse",
): Promise<DispatchOrderPdfPayload> {
  const dispatchOrder = await getDispatchOrderBySecuencia(
    secuencia,
    organizationId,
  );

  if (!dispatchOrder) {
    throw new Error("Dispatch order not found");
  }

  if (
    !dispatchOrder.dispatchOrderU ||
    dispatchOrder.dispatchOrderU.length === 0
  ) {
    throw new Error("Dispatch order has no items");
  }

  const issueDate = formatDate(dispatchOrder.DOGFechaCreado);
  // Orders without a pick-up address use the main warehouse one.
  const pickUpAddress =
    dispatchOrder.DOGPickup?.trim() ||
    (
      await prisma.almacen.findFirst({
        where: { ALOrganizationId: organizationId },
        orderBy: { ALOrgSecuencia: "asc" },
      })
    )?.ALDireccion ||
    "";
  const { ciudad } = dispatchOrder;
  const deliveryCity = `${ciudad.nombre}, ${ciudad.estado.nombre}, ${ciudad.estado.pais.nombre}`;
  const totalQuantity = dispatchOrder.dispatchOrderU.reduce(
    (sum, item) => sum + Number(item.DOUCantidad),
    0,
  );
  const totalWeightKg = Number((dispatchOrder as any).DOGPesoTotalKg ?? 0);

  const clientName = dispatchOrder.cltemae?.CNombreCliente?.trim() || "";
  const businessName =
    dispatchOrder.cltemae?.CRazonSocial?.trim() || clientName || "N/A";

  return {
    businessName,
    cityInfo: PICKUP_CITY,
    clientName,
    company: {
      logoDataUrl: getLogoDataUrl(),
    },
    dispatchOrderNumber: String(dispatchOrder.DOGNro),
    dropOffAddress: dispatchOrder.DOGDireccionEntrega || "",
    dropOffCityInfo: deliveryCity,
    issueDate,
    ...(variant === "warehouse" ? { copyLabel: "WAREHOUSE COPY" } : {}),
    items:
      variant === "warehouse"
        ? buildWarehouseLines(dispatchOrder.dispatchOrderU)
        : buildClientLines(dispatchOrder.dispatchOrderU),
    pacaTerms: PACA_TERMS,
    pickUpAddress,
    ...(dispatchOrder.DOGPurchaseOrder?.trim()
      ? { poNumber: dispatchOrder.DOGPurchaseOrder.trim() }
      : {}),
    ...(dispatchOrder.DOGPurchaseOrderId
      ? { purchaseOrderRef: String(dispatchOrder.DOGPurchaseOrderId) }
      : {}),
    totalPallets: sumPallets(dispatchOrder.dispatchOrderU),
    totalQuantity,
    totalWeightKg,
    vendorName: dispatchOrder.vendedor?.VNombre || "N/A",
  };
}

/**
 * On-demand PDF of the dispatch order. There is a single document, so this is the client
 * variant by default: the same one that is emailed to the client and the warehouse.
 */
export async function generateDispatchOrderPDF(
  secuencia: number,
  organizationId: string,
  variant: DispatchOrderPdfVariant = "client",
): Promise<Buffer> {
  const payload = await buildDispatchOrderPdfPayload(
    secuencia,
    organizationId,
    variant,
  );
  return requestDispatchOrderPdf(payload);
}

/**
 * The single dispatch-order document: the client variant of the PDF, sent to both the
 * client and the warehouse (who gets the pick instructions in the email body, not in a
 * separate document).
 *
 * `pickList` is the warehouse variant of the payload (real product to pick, lot, and the
 * description a substituted line is dispatched under). It is for the email body only and
 * must never be sent to the client.
 */
export async function generateDispatchOrderDocument(
  secuencia: number,
  organizationId: string,
): Promise<{
  pdfBuffer: Buffer;
  pickList: DispatchOrderPdfPayload;
}> {
  const [clientPayload, pickList] = await Promise.all([
    buildDispatchOrderPdfPayload(secuencia, organizationId, "client"),
    buildDispatchOrderPdfPayload(secuencia, organizationId, "warehouse"),
  ]);
  const pdfBuffer = await requestDispatchOrderPdf(clientPayload);
  return { pdfBuffer, pickList };
}
