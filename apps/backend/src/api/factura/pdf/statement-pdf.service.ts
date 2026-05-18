import { getStatementData } from "../factura.service.js";
import type { StatementPdfPayload } from "../../../pdf/pdf-contracts.js";
import { requestStatementPdf } from "../../../pdf/pdf-service.client.js";
import {
  formatDateDdMmYyyyInTimezone,
  isInvoicePastDue,
} from "../../../utils/business-dates.js";
import { fileURLToPath } from "node:url";
import fs from "fs";
import path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getLogoDataUrl(): string {
  const logoPath = path.join(__dirname, "../../../assets/logo-cima.png");
  const logoBase64 = fs.readFileSync(logoPath).toString("base64");
  return `data:image/png;base64,${logoBase64}`;
}

const STATEMENT_COMPANY = {
  address: "15967 SW 2nd St, Pembroke Pines Fl, 33027",
  dumsNo: "041467388",
  email: "admin@cimaproduceinc.com",
  name: "CIMA PRODUCE INC.",
  pacaNo: "20240487",
  phone: "+1 786 6413347",
};

export async function buildStatementPdfPayload(
  clienteId: number,
  organizationId: string,
): Promise<StatementPdfPayload> {
  const { rows, clientName, total } = await getStatementData(
    clienteId,
    organizationId,
  );
  if (rows.length === 0) {
    throw new Error("No invoices with balance found for this client");
  }

  return {
    clientName,
    company: {
      ...STATEMENT_COMPANY,
      logoDataUrl: getLogoDataUrl(),
    },
    rows: rows.map((row) => ({
      amount: row.amount,
      dueDate: formatDateDdMmYyyyInTimezone(row.dueDate),
      invoiceNumber: row.invoiceNumber.toString(),
      isPastDue: isInvoicePastDue(row.dueDate),
      issueDate: formatDateDdMmYyyyInTimezone(row.issueDate),
    })),
    statementDate: formatDateDdMmYyyyInTimezone(new Date()),
    total,
  };
}

export async function generateStatementPDF(
  clienteId: number,
  organizationId: string,
): Promise<Buffer> {
  const payload = await buildStatementPdfPayload(clienteId, organizationId);
  return requestStatementPdf(payload);
}
