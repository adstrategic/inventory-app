import { fileURLToPath } from "node:url";
import fs from "fs";
import path from "node:path";
import { getPurchaseOrderBySecuencia } from "../purchase-order.service.js";
import type { PurchaseOrderPdfPayload } from "../../../pdf/pdf-contracts.js";
import { requestPurchaseOrderPdf } from "../../../pdf/pdf-service.client.js";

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

  const items = purchaseOrder.purchaseOrderU.map((item, index) => {
    // Service lines (SECONDARY) carry no quantity, so the negotiated price is
    // the line amount on its own.
    const quantity = Number(item.POUCantidad ?? 1);
    const unitPrice = Number(item.POUValorUnitario ?? 0);
    return {
      amount: quantity * unitPrice,
      description: item.invcaruni?.CKDescripcion || item.POUDescripcion || "",
      index: index + 1,
      quantity,
      unitPrice,
    };
  });

  return {
    company: {
      ...PURCHASE_ORDER_COMPANY,
      logoDataUrl: getLogoDataUrl(),
    },
    footerNote: FOOTER_NOTE,
    items,
    notes: purchaseOrder.POGObservaciones?.trim() ?? "",
    orderDate: formatDate(purchaseOrder.POGFechaCreado),
    purchaseOrderNumber: String(purchaseOrder.POGNro),
    terms: {
      negotiation: purchaseOrder.POGTerminosNegociacion ?? "",
      payment: purchaseOrder.POGTerminosPago ?? "",
      sale: purchaseOrder.POGTerminoVenta ?? "",
      ship: purchaseOrder.POGFechaEnvio ?? "",
    },
    total: items.reduce((sum, item) => sum + item.amount, 0),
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
