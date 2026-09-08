import { fileURLToPath } from "node:url";
import fs from "fs";
import path from "node:path";
import { getLiquidationData } from "../liquidation.service.js";
import type { LiquidationPdfPayload } from "../../../pdf/pdf-contracts.js";
import { requestLiquidationPdf } from "../../../pdf/pdf-service.client.js";
import {
  INVOICE_DATE_ONLY_TZ,
  toDateStringInTimezone,
} from "../../../utils/business-dates.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getLogoDataUrl(): string {
  const logoPath = path.join(__dirname, "../../../assets/logo-cima.png");
  const logoBase64 = fs.readFileSync(logoPath).toString("base64");
  return `data:image/png;base64,${logoBase64}`;
}

// Same header the statement PDF prints.
const LIQUIDATION_COMPANY = {
  address: "15967 SW 2nd St, Pembroke Pines Fl, 33027",
  dumsNo: "041467388",
  email: "admin@cimaproduceinc.com",
  name: "CIMA PRODUCE INC.",
  pacaNo: "20240487",
  phone: "+1 786 6413347",
};

/** Calendar date as mm/dd/yyyy. */
function formatDate(date: Date): string {
  const [year, month, day] = toDateStringInTimezone(
    date,
    INVOICE_DATE_ONLY_TZ,
  ).split("-");
  return `${month}/${day}/${year}`;
}

export async function buildLiquidationPdfPayload(
  secuencia: number,
  organizationId: string,
): Promise<LiquidationPdfPayload> {
  const liquidation = await getLiquidationData(secuencia, organizationId);

  return {
    arrivalDate: liquidation.arrivalDate
      ? formatDate(liquidation.arrivalDate)
      : null,
    boxesLeft: liquidation.boxesLeft,
    boxesLeftToArrive: liquidation.boxesLeftToArrive,
    company: {
      ...LIQUIDATION_COMPANY,
      logoDataUrl: getLogoDataUrl(),
    },
    expenses: liquidation.expenses,
    expensesSubtotal: liquidation.expensesSubtotal,
    grandTotal: liquidation.grandTotal,
    inventorySubtotal: liquidation.inventorySubtotal,
    inventorySubtotalIsEstimated: liquidation.inventorySubtotalIsEstimated,
    notes: liquidation.notes,
    purchaseOrderNumber: String(liquidation.purchaseOrderNumber),
    sales: liquidation.sales,
    supplierName: liquidation.supplierName,
    totalBoxes: liquidation.totalBoxes,
    totalExpenses: liquidation.totalExpenses,
    totalSales: liquidation.totalSales,
  };
}

export async function generateLiquidationPDF(
  secuencia: number,
  organizationId: string,
): Promise<Buffer> {
  const payload = await buildLiquidationPdfPayload(secuencia, organizationId);
  return requestLiquidationPdf(payload);
}
