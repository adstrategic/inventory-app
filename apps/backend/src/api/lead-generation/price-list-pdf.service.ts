import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { PriceListItem } from "../../emails/PriceListEmail.js";
import type { PriceListPdfPayload } from "../../pdf/pdf-contracts.js";
import { requestPriceListPdf } from "../../pdf/pdf-service.client.js";
import { formatPriceListDateLabel } from "./lead-generation-email.service.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOGO_PATH = path.join(__dirname, "../../assets/logo-cima.png");

function getLogoDataUrl(): string {
  const logoBase64 = readFileSync(LOGO_PATH).toString("base64");
  return `data:image/png;base64,${logoBase64}`;
}

export async function generatePriceListPdfBuffer(options: {
  items: PriceListItem[];
  dateLabel?: string;
}): Promise<Buffer> {
  const payload: PriceListPdfPayload = {
    dateLabel: options.dateLabel ?? formatPriceListDateLabel(),
    logoDataUrl: getLogoDataUrl(),
    items: options.items,
  };
  return requestPriceListPdf(payload);
}
