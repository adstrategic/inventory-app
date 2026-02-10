import { TDocumentDefinitions } from "pdfmake/interfaces";
import PdfPrinter from "pdfmake";
import { getStatementData } from "../factura.service";
import fs from "fs";
import path from "path";

const fonts = {
  Roboto: {
    normal: "Helvetica",
    bold: "Helvetica-Bold",
    italics: "Helvetica-Oblique",
    bolditalics: "Helvetica-BoldOblique",
  },
};

const printer = new PdfPrinter(fonts);

function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const year = d.getFullYear();
  return `${month}/${day}/${year}`;
}

function formatCurrency(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return `$${num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function isMoreThanThirtyDaysPastDue(date: Date | string): boolean {
  const d = typeof date === "string" ? new Date(date) : date;
  const today = new Date();
  const diffInMs = today.getTime() - d.getTime();
  const diffInDays = diffInMs / (1000 * 60 * 60 * 24);
  return diffInDays > 30;
}

/**
 * Generates a statement PDF for a client: header + table DATE | INVOICE | AMOUNT + total.
 */
export async function generateStatementPDF(
  clienteId: number,
  organizacionId: string,
): Promise<Buffer> {
  const { rows, clientName, total } = await getStatementData(
    clienteId,
    organizacionId,
  );

  if (rows.length === 0) {
    throw new Error("No invoices with balance found for this client");
  }

  const companyName = "CIMA PRODUCE INC.";
  const companyAddress = "15967 SW 2nd St, Pembroke Pines Fl, 33027";
  const companyEmail = "admin@cimaproduceinc.com";
  const companyPhone = "+1 786 6413347";
  const dumsNo = "041467388";
  const pacaNo = "20240487";

  const statementDate = formatDate(new Date());
  const logoPath = path.join(__dirname, "../../../assets/logo-cima.png");
  const logoBase64 = fs.readFileSync(logoPath).toString("base64");
  const logoDataUrl = `data:image/png;base64,${logoBase64}`;

  const tableBody = [
    [
      {
        text: `STATEMENT ${clientName} ${statementDate}`,
        alignment: "center",
        colSpan: 4,
        bold: true,
        fillColor: "#333",
        color: "#fff",
        margin: [8, 8],
      },
      {},
      {},
      {},
    ],
    [
      {
        text: "ISSUE DATE",
        style: "tableHeader",
        bold: true,
        fillColor: "#E5E5E5",
        margin: [0, 10, 0, 10],
      },
      {
        text: "DUE DATE",
        style: "tableHeader",
        bold: true,
        fillColor: "#E5E5E5",
        margin: [0, 10, 0, 10],
      },
      {
        text: "INVOICE",
        style: "tableHeader",
        bold: true,
        fillColor: "#E5E5E5",
        margin: [0, 10, 0, 10],
      },
      {
        text: "AMOUNT",
        style: "tableHeader",
        bold: true,
        fillColor: "#E5E5E5",
        alignment: "center" as const,
        margin: [0, 10, 0, 10],
      },
    ],
    ...rows.map((r) => {
      const isOverdueMoreThanThirtyDays = isMoreThanThirtyDaysPastDue(r.dueDate);
      const color = isOverdueMoreThanThirtyDays ? "red" : undefined;

      return [
        { text: `\n${formatDate(r.issueDate)}\n`, color },
        { text: `\n${formatDate(r.dueDate)}\n`, color },
        { text: `\n${r.invoiceNumber.toString()}`, alignment: "center", color },
        {
          text: `\n${formatCurrency(r.amount)}`,
          alignment: "center" as const,
          color,
        },
      ];
    }),
    [
      { text: `\nTOTAL`, colSpan: 3, bold: true, alignment: "center" as const },
      {},
      {},
      {
        text: `\n${formatCurrency(total)}`,
        bold: true,
        alignment: "center" as const,
      },
    ],
  ];

  const docDefinition: TDocumentDefinitions = {
    pageSize: "LETTER",
    pageMargins: [40, 60, 40, 60],
    content: [
      {
        columns: [
          {
            width: 300,
            image: logoDataUrl,
            fit: [300, 150],
            margin: [0, 0, 20, 0],
          },
          {
            width: "*",
            stack: [
              {
                text: companyName,
                fontSize: 18,
                bold: true,
                color: "#008000",
                marginBottom: 5,
                alignment: "right" as const,
              },
              {
                text: companyAddress,
                fontSize: 14,
                marginBottom: 3,
                alignment: "right" as const,
              },
              {
                text: `Email: ${companyEmail}`,
                fontSize: 14,
                marginBottom: 3,
                alignment: "right" as const,
              },
              {
                text: `Phone: ${companyPhone}`,
                fontSize: 14,
                marginBottom: 3,
                alignment: "right" as const,
              },
              {
                text: `DUMS No: ${dumsNo}`,
                fontSize: 14,
                marginBottom: 3,
                alignment: "right" as const,
              },
              {
                text: `PACA No: ${pacaNo}`,
                fontSize: 14,
                alignment: "right" as const,
              },
            ],
          },
        ],
        marginBottom: 30,
      },
      {
        table: {
          headerRows: 2,
          widths: ["auto", "auto", "auto", "*"],
          body: tableBody as any,
        },
      },
    ],
    styles: {
      tableHeader: {
        alignment: "left",
      },
    },
  };

  return new Promise((resolve, reject) => {
    const doc = printer.createPdfKitDocument(docDefinition);
    const chunks: Buffer[] = [];
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    doc.end();
  });
}
