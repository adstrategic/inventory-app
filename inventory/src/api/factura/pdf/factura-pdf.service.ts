import { TDocumentDefinitions } from "pdfmake/interfaces";
import PdfPrinter from "pdfmake";
import { getFacturaBySecuencia } from "../factura.service";
import fs from "fs";
import path from "path";

// Initialize pdfmake with default fonts (Roboto)
// For production, you may want to add custom fonts
const fonts = {
  Roboto: {
    normal: "Helvetica",
    bold: "Helvetica-Bold",
    italics: "Helvetica-Oblique",
    bolditalics: "Helvetica-BoldOblique",
  },
};

const printer = new PdfPrinter(fonts);

/**
 * Formats a date to YYYY-MM-DD format (as shown in the invoice image)
 */
function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const year = d.getFullYear();
  return `${year}-${month}-${day}`;
}

/**
 * Formats currency to $X.XX format
 */
function formatCurrency(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return `$${num.toFixed(2)}`;
}

/**
 * Generates a PDF for an invoice
 * @param secuencia - The organization sequence number of the invoice
 * @param organizacionId - The organization ID
 * @returns PDF buffer
 */
export async function generateFacturaPDF(
  secuencia: number,
  organizacionId: string
): Promise<Buffer> {
  // Fetch invoice with all required relations
  const factura = await getFacturaBySecuencia(secuencia, organizacionId);

  if (!factura) {
    throw new Error("Invoice not found");
  }

  // Validate that invoice has items
  if (!factura.facturau || factura.facturau.length === 0) {
    throw new Error("Invoice has no items");
  }

  // Format dates
  const invoiceDate = formatDate(factura.FGFechaCreado);
  const dueDate = formatDate(factura.FGFechaVencimiento);

  // Company information (hardcoded for CIMA PRODUCE INC. - can be made configurable)
  const companyName = "CIMA PRODUCE INC.";
  const companyAddress = "15967 SW 2nd St Pembroke Pines FL, 33027";
  const companyEmail = "admin@cimaproduceinc.com";
  const companyPhone = "+1 786 641 3347";
  const dumsNo = "041467388";
  const pacaNo = "20240487";

  // Client (Billed To) information
  const clientName =
    factura.cltemae?.CRazonSocial || factura.cltemae?.CNombreCliente || "N/A";
  const clientAddress =
    factura.cltemae?.CDireccion || factura.FGDireccionEntrega || "N/A";
  const clientPhone =
    factura.cltemae?.CTelefono1 || factura.FGTelefono1 || "N/A";
  const clientContact = factura.cltemae?.CNombreCliente || "N/A";
  const clientEmail = factura.cltemae?.CCorreo1 || factura.FGCorreo1 || "N/A";

  // Invoice message/remarks (from conditions or custom field)
  const invoiceMessage =
    factura.FGCondicion1 || factura.FGCondicion2 || factura.FGCondicion3 || "";

  // Build itemized table rows
  const tableBody = factura.facturau.map((item, index) => [
    {
      text: `\n${index + 1}\n\n`,
      alignment: "center" as const,
    },
    {
      text: `\n${item.invcaruni.CKDescripcion}`,
    },
    {
      text: `\n${item.FUCantidad.toString()}`,
      alignment: "right" as const,
    },
    {
      text: `\n${formatCurrency(Number(item.FUVrUnitario))}`,
      alignment: "right" as const,
    },
    {
      text: `\n${formatCurrency(Number(item.FUVrNeto))}`,
      alignment: "right" as const,
    },
  ]);

  // Calculate totals
  const subtotal =
    Number(factura.FGValorTotalNeto) + Number(factura.FGTotalDescuento);
  const discount = Number(factura.FGTotalDescuento);
  const invoiceTotal = Number(factura.FGValorTotalNeto);

  // Load logo
  const logoPath = path.join(__dirname, "../../../assets/logo-cima.png");
  const logoBase64 = fs.readFileSync(logoPath).toString("base64");
  const logoDataUrl = `data:image/png;base64,${logoBase64}`;

  // Wire transfer instructions (can be made configurable)
  const wireTransferInstructions =
    "Wire Transfer Instruction - Account Name: CIMA PRODUCE INC Account No 898118377154 ACH: 063100277 WIRE: 026009593 Bank of America";

  // PACA terms
  const pacaTerms =
    "PACA TERMS APPLY. CIMA PRODUCE INC. Interest at 1.5% per month added to unpaid balance. Interest and attorney's fees necessary to collect any balance due hereunder shall be considered sums owing in connection with this transaction under the PACA trust. The perishable agricultural commodities listed on this invoice are sold subject to the statutory trust authorized by Section 5 (c) of the Perishable Agricultural Commodities Act, 1930 (7 U.S.C 499e(c)). The seller of these commodities retains a trust claim over these commodities, all inventories of food or other products derived from these commodities, and any receivables or proceeds from the sale of these commodities until full payment is received. All transactions are condition only, no grade contracts and PACA good delivery standards apply, unless a grade is specifically stated. No claims will be honored unless the Buyer notifies Cima Produce Inc. of the claim no later than 24 hours after arrival. All prices are subject to change and availability. All produce is sold FOB Good Delivery.";

  // PDF document definition
  const docDefinition: TDocumentDefinitions = {
    pageSize: "LETTER",
    pageMargins: [40, 60, 40, 60],
    content: [
      // Header Section: Logo on left, Company info in middle, Invoice details on right
      {
        columns: [
          // Left: Logo
          {
            width: 200,
            image: logoDataUrl,
            fit: [200, 100],
            margin: [0, 0, 20, 0],
          },
          // Middle: Company information
          {
            width: "*",
            stack: [
              {
                text: companyName,
                fontSize: 18,
                bold: true,
                color: "#008000", // Green color
                marginBottom: 5,
                alignment: "right",
              },
              {
                text: companyAddress,
                fontSize: 10,
                marginBottom: 3,
                alignment: "right",
              },
              {
                text: `Email: ${companyEmail}`,
                fontSize: 10,
                marginBottom: 3,
                alignment: "right",
              },
              {
                text: `Phone: ${companyPhone}`,
                fontSize: 10,
                marginBottom: 3,
                alignment: "right",
              },
              //   {
              //     columns: [
              //       {
              //         text: `DUMS No: ${dumsNo}`,
              //         fontSize: 10,
              //         width: "auto",
              //         marginRight: 20,
              //         alignment: "right",
              //       },
              //       {
              //         text: `PACA No: ${pacaNo}`,
              //         fontSize: 10,
              //         width: "auto",
              //         alignment: "right",
              //       },
              //     ],
              //   },
            ],
          },
        ],
        marginBottom: 30,
      },
      // Billed To section
      {
        columns: [
          {
            stack: [
              {
                text: "BILLED TO:",
                fontSize: 11,
                bold: true,
                marginBottom: 5,
              },
              {
                stack: [
                  {
                    text: clientName,
                    fontSize: 11,
                    marginBottom: 3,
                  },
                  {
                    text: clientAddress,
                    fontSize: 11,
                    marginBottom: 3,
                  },
                  {
                    text: `Phone: ${clientPhone}`,
                    fontSize: 11,
                    marginBottom: 3,
                  },
                  {
                    text: `Contact Person: ${clientContact}`,
                    fontSize: 11,
                    marginBottom: 3,
                  },
                  {
                    text: `Email: ${clientEmail}`,
                    fontSize: 11,
                    marginBottom: 20,
                  },
                ],
              },
            ],
          },

          // Right: Invoice details
          {
            width: 180,
            stack: [
              {
                text: `INVOICE No: ${factura.FGNro.toString().padStart(
                  4,
                  "0"
                )}`,
                fontSize: 12,
                bold: true,
                marginBottom: 5,
                alignment: "right" as const,
              },
              {
                text: `INVOICE date: ${invoiceDate}`,
                fontSize: 10,
                marginBottom: 3,
                alignment: "right" as const,
              },
              {
                text: `INVOICE due date: ${dueDate}`,
                fontSize: 10,
                marginBottom: 3,
                alignment: "right" as const,
              },
              ...(invoiceMessage
                ? [
                    {
                      text: `MESSAGE: ${invoiceMessage}`,
                      fontSize: 10,
                      marginBottom: 3,
                      alignment: "right" as const,
                    },
                  ]
                : []),
            ],
          },
        ],
      },
      // Itemized Table
      {
        table: {
          headerRows: 1,
          widths: [30, "*", 60, 80, 80],
          body: [
            // Header row
            [
              {
                text: "ITEM",
                style: "tableHeader",
                bold: true,
                fillColor: "#E5E5E5",
                alignment: "center",
                margin: [0, 10, 0, 10],
              },
              {
                text: "DESCRIPTION",
                style: "tableHeader",
                bold: true,
                fillColor: "#E5E5E5",
                alignment: "center",
                margin: [0, 10, 0, 10],
              },
              {
                text: "QTY",
                style: "tableHeader",
                bold: true,
                fillColor: "#E5E5E5",
                alignment: "center",
                margin: [0, 10, 0, 10],
              },
              {
                text: "PRICE PER UNIT",
                style: "tableHeader",
                bold: true,
                fillColor: "#E5E5E5",
                alignment: "center",
                margin: [0, 10, 0, 10],
              },
              {
                text: "AMOUNT",
                style: "tableHeader",
                bold: true,
                fillColor: "#E5E5E5",
                alignment: "center",
                margin: [0, 10, 0, 10],
              },
            ],
            // Data rows
            ...tableBody,
          ],
        },
        marginBottom: 20,
      },
      // Totals section - using columns to align right without overflow
      {
        columns: [
          {
            width: "*",
            text: "",
          },
          {
            width: "auto",
            layout: "noBorders",
            table: {
              widths: ["auto", "auto"],
              body: [
                [
                  {
                    text: "Sub total:",
                    fontSize: 11,
                    alignment: "right" as const,
                    margin: [0, 5, 5, 5],
                  },
                  {
                    text: formatCurrency(subtotal),
                    fontSize: 11,
                    alignment: "right" as const,
                    margin: [0, 5, 0, 5],
                  },
                ],
                [
                  {
                    text: "Discount:",
                    fontSize: 11,
                    alignment: "right" as const,
                    margin: [0, 5, 5, 5],
                  },
                  {
                    text: formatCurrency(discount),
                    fontSize: 11,
                    alignment: "right" as const,
                    margin: [0, 5, 0, 5],
                  },
                ],
                [
                  {
                    text: "Invoice total:",
                    fontSize: 11,
                    bold: true,
                    alignment: "right" as const,
                    margin: [0, 5, 5, 5],
                  },
                  {
                    text: formatCurrency(invoiceTotal),
                    fontSize: 11,
                    bold: true,
                    alignment: "right" as const,
                    margin: [0, 5, 0, 5],
                  },
                ],
              ],
            },
          },
        ],
        marginBottom: 30,
      },

      // Remarks section
      {
        text: "REMARKS:",
        fontSize: 11,
        bold: true,
        marginBottom: 5,
      },
      {
        text: wireTransferInstructions,
        fontSize: 10,
        marginBottom: 20,
        color: "#666666",
      },
      // PACA Terms section
      {
        text: pacaTerms,
        fontSize: 9,
        alignment: "justify",
        marginBottom: 20,
        color: "#666666",
      },
    ],
    styles: {
      tableHeader: {
        fontSize: 10,
        bold: true,
      },
    },
    defaultStyle: {
      font: "Roboto",
      fontSize: 10,
    },
  };

  // Generate PDF
  const pdfDoc = printer.createPdfKitDocument(docDefinition);

  // Convert to buffer
  return new Promise<Buffer>((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    pdfDoc.on("data", (chunk: Uint8Array) => chunks.push(chunk));
    pdfDoc.on("end", () => {
      const buffer = Buffer.concat(chunks);
      resolve(buffer);
    });
    pdfDoc.on("error", (error: Error) => {
      reject(error);
    });
    pdfDoc.end();
  });
}
