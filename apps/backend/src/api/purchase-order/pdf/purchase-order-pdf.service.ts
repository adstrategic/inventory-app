import { fileURLToPath } from "node:url";
import fs from "fs";
import path from "node:path";
import { formatLongDate } from "../../../utils/business-dates.js";
import { getPurchaseOrderBySecuencia } from "../purchase-order.service.js";
import { buildPurchaseOrderRows } from "../purchase-order.invoiced-prices.js";
import type { PurchaseOrderPdfPayload } from "../../../pdf/pdf-contracts.js";
import { requestPurchaseOrderPdf } from "../../../pdf/pdf-service.client.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getLogoDataUrl(): string {
  const logoPath = path.join(__dirname, "../../../assets/logo-cima.png");
  const logoBase64 = fs.readFileSync(logoPath).toString("base64");
  return `data:image/png;base64,${logoBase64}`;
}

// Same header the statement and liquidation PDFs print — Organization only
// stores a name, so the rest of the letterhead lives here.
const PURCHASE_ORDER_COMPANY = {
  address: "7850 Nw 25 St Suit 102 Doral Fl 33122",
  contact: "Pablo Alzate",
  dumsNo: "041467388",
  email: "ADMIN@CIMAPRODUCEINC.COM",
  name: "CIMA PRODUCE INC",
  pacaNo: "20240487",
  phone: "+1 786 641 3347",
};

const FOOTER_NOTE =
  "Product is to satisfy a US#1 or equivalent when inspected on arrival. Shipper will put a temperature recorder next to product in the truck and write the recorder number on the bill of landing. Any claims may be made in Miami-Dade County, Florida.";

export async function buildPurchaseOrderPdfPayload(
  secuencia: number,
  organizationId: string,
): Promise<PurchaseOrderPdfPayload> {
  const purchaseOrder = await getPurchaseOrderBySecuencia(
    secuencia,
    organizationId,
  );

  if (
    !purchaseOrder.purchaseOrderU ||
    purchaseOrder.purchaseOrderU.length === 0
  ) {
    throw new Error("Purchase order has no items");
  }

  // Each line prints one row per price it was invoiced at (plus what is still
  // to be invoiced), so every row matches the supplier's invoices. A line never
  // invoiced, or invoiced at one price, prints as a single row like before.
  // The agreed price is internal and never printed.
  const items = purchaseOrder.purchaseOrderU
    .flatMap((item) => {
      const description =
        item.invcaruni?.CKDescripcion || item.POUDescripcion || "";
      return buildPurchaseOrderRows({
        cantidad: item.POUCantidad == null ? null : Number(item.POUCantidad),
        // No price (open price) prints as "-", never as $0.00.
        precio:
          item.POUValorUnitario == null ? null : Number(item.POUValorUnitario),
        invoiced: item.payableInvoiceU.map((piu) => ({
          cantidad:
            piu.PIUCantidadRecibida == null
              ? null
              : Number(piu.PIUCantidadRecibida),
          vrUnitario: Number(piu.PIUVrUnitario),
          vrNeto: Number(piu.PIUVrNeto),
        })),
      }).map((row) => ({ ...row, description }));
    })
    .map((row, index) => ({ ...row, index: index + 1 }));

  return {
    company: {
      ...PURCHASE_ORDER_COMPANY,
      logoDataUrl: getLogoDataUrl(),
    },
    footerNote: FOOTER_NOTE,
    items,
    notes: purchaseOrder.POGObservaciones?.trim() ?? "",
    orderDate: formatLongDate(purchaseOrder.POGFechaCreado),
    purchaseOrderNumber: String(purchaseOrder.POGNro),
    terms: {
      negotiation: purchaseOrder.POGTerminosNegociacion ?? "",
      payment: purchaseOrder.POGTerminosPago ?? "",
      sale: purchaseOrder.POGTerminoVenta ?? "",
      ship: purchaseOrder.POGFechaEnvio ?? "",
    },
    // Unknown as soon as any row has no price.
    total: items.some((item) => item.amount == null)
      ? null
      : items.reduce((sum, item) => sum + (item.amount ?? 0), 0),
    voided: purchaseOrder.POGEstado === "VOIDED",
    vendor: {
      contact: purchaseOrder.POGContacto ?? "",
      email: purchaseOrder.POGCorreo1,
      name: purchaseOrder.mproved?.MPDescripcion || "N/A",
      phone: purchaseOrder.POGTelefono1 ?? "",
    },
  };
}

export async function generatePurchaseOrderPDF(
  secuencia: number,
  organizationId: string,
): Promise<Buffer> {
  const payload = await buildPurchaseOrderPdfPayload(secuencia, organizationId);
  return requestPurchaseOrderPdf(payload);
}
