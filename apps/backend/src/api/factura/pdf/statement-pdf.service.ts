import { getStatementData } from "../factura.service.js";
import type { StatementPdfPayload } from "../../../pdf/pdf-contracts.js";
import { requestStatementPdf } from "../../../pdf/pdf-service.client.js";
import { fileURLToPath } from "node:url";
import fs from "fs";
import path from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const year = d.getFullYear();
  return `${month}/${day}/${year}`;
}

function startOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** True when today is at least one calendar day after the due date (not red on the due date itself). */
function isPastDueByAtLeastOneDay(date: Date | string): boolean {
  const due = typeof date === "string" ? new Date(date) : date;
  const msPerDay = 1000 * 60 * 60 * 24;
  return startOfLocalDay(new Date()).getTime() - startOfLocalDay(due).getTime() >= msPerDay;
}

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
      dueDate: formatDate(row.dueDate),
      invoiceNumber: row.invoiceNumber.toString(),
      isPastDue: isPastDueByAtLeastOneDay(row.dueDate),
      issueDate: formatDate(row.issueDate),
    })),
    statementDate: formatDate(new Date()),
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
