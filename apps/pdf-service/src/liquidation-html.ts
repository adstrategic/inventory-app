import type { LiquidationPdfPayload } from "./schema.js";
import { getWatermarkStyles } from "./watermark.js";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Negatives print as -$1,000.00 rather than $-1,000.00. */
function formatCurrency(amount: number): string {
  const absolute = Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${amount < 0 ? "-" : ""}$${absolute}`;
}

function formatQuantity(value: number): string {
  return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

function emptyRow(message: string): string {
  return `
        <tr>
          <td class="empty" colspan="2">${escapeHtml(message)}</td>
        </tr>`;
}

export function buildLiquidationHtml(payload: LiquidationPdfPayload): string {
  const expenseRows =
    payload.expenses.length > 0
      ? payload.expenses
          .map(
            (line) => `
        <tr>
          <td>${escapeHtml(line.label)}</td>
          <td class="amount">${formatCurrency(line.amount)}</td>
        </tr>`,
          )
          .join("")
      : emptyRow("No expenses registered");

  const salesRows =
    payload.sales.length > 0
      ? payload.sales
          .map(
            (row) => `
        <tr>
          <td class="center">${escapeHtml(row.invoiceNumber)}</td>
          <td class="amount">${formatCurrency(row.amount)}</td>
        </tr>`,
          )
          .join("")
      : emptyRow("No sales registered for this lot");

  // Header titles depend on stock left AND PO boxes still expected to arrive.
  const titleParts: string[] = [];
  if (payload.boxesLeft > 0) {
    titleParts.push(
      `<p class="subtitle">Partial liquidation: ${formatQuantity(
        payload.boxesLeft,
      )} boxes left</p>`,
    );
  } else if (payload.boxesLeftToArrive === 0) {
    titleParts.push(`<p class="subtitle">Closed liquidation</p>`);
  }
  if (payload.boxesLeftToArrive > 0) {
    titleParts.push(
      `<p class="subtitle-secondary">${formatQuantity(
        payload.boxesLeftToArrive,
      )} boxes left to arrive</p>`,
    );
  }
  const subtitle = titleParts.join("\n      ");

  // Receptions still awaiting their supplier invoice are carried at the price
  // they entered inventory at, so the subtotal can still move. Say so on the
  // row rather than letting a printed liquidation read as final.
  const inventoryEstimateNote = payload.inventorySubtotalIsEstimated
    ? `<span class="estimate-note">Estimated — awaiting supplier invoice</span>`
    : "";

  const grandTotalClass =
    payload.grandTotal < 0 ? "amount negative" : "amount";

  const notes = payload.notes?.trim()
    ? ` ${escapeHtml(payload.notes.trim())}`
    : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <style>
      @page { size: Letter; margin: 40px 40px 60px; }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: Helvetica, Arial, sans-serif;
        font-size: 13px;
        color: #111;
      }
      ${getWatermarkStyles()}
      .header {
        display: grid;
        grid-template-columns: 260px 1fr;
        gap: 20px;
        margin-bottom: 24px;
      }
      .logo {
        width: 240px;
        max-height: 110px;
        object-fit: contain;
      }
      .company {
        text-align: right;
      }
      .company-title {
        margin: 0 0 5px;
        font-size: 18px;
        font-weight: 700;
        color: #008000;
      }
      .company-line {
        margin: 0 0 3px;
        font-size: 13px;
      }
      .subtitle {
        margin: -8px 0 8px;
        text-align: center;
        font-size: 14px;
        font-weight: 700;
        color: #333;
      }
      .subtitle-secondary {
        margin: 0 0 20px;
        text-align: center;
        font-size: 13px;
        font-weight: 400;
        color: #333;
      }
      /* When the secondary line is the only title, keep the bottom gap. */
      .subtitle-secondary:first-of-type {
        margin-top: -8px;
      }
      .subtitle:last-of-type {
        margin-bottom: 20px;
      }
      td.amount.negative {
        color: #c00;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 20px;
      }
      /* A lot with many sales invoices legitimately runs past one page; keep
         rows and the balance block intact when it does. */
      tr { break-inside: avoid; }
      table:last-of-type { break-inside: avoid; }
      th, td {
        border: 1px solid #999;
        padding: 7px 8px;
      }
      td.amount {
        width: 34%;
        text-align: center;
      }
      .center { text-align: center; }
      .section-row td {
        background: #333;
        color: #fff;
        text-align: center;
        font-weight: 700;
      }
      .label-row td, .label-row th {
        background: #e5e5e5;
        font-weight: 700;
        text-align: center;
      }
      /* Subtotals sit a shade lighter than the darker total row so the two
         read as distinct tiers. */
      .subtotal-row td {
        background: #f2f2f2;
        font-weight: 700;
      }
      .subtotal-row td.amount { text-align: center; }
      /* Sits under the row label, quieter than it, so the caveat travels with
         the figure without competing with it. */
      .estimate-note {
        display: block;
        margin-top: 2px;
        font-size: 11px;
        font-weight: 400;
        font-style: italic;
        color: #666;
      }
      .total-row td {
        background: #e5e5e5;
        font-weight: 700;
      }
      .total-row td.amount { text-align: center; }
      .empty {
        text-align: center;
        color: #666;
        font-style: italic;
      }
      .notes {
        min-height: 50px;
      }
      .notes-title {
        font-weight: 700;
      }
    </style>
  </head>
  <body>
    <div class="pdf-content">
      <div class="header">
        <img class="logo" src="${payload.company.logoDataUrl}" alt="Company logo" />
        <div class="company">
          <p class="company-title">${escapeHtml(payload.company.name)}</p>
          <p class="company-line">${escapeHtml(payload.company.address)}</p>
          <p class="company-line">${escapeHtml(payload.company.email)}</p>
          <p class="company-line">Phone ${escapeHtml(payload.company.phone)}</p>
          <p class="company-line">DUNS No ${escapeHtml(payload.company.dumsNo)}</p>
          <p class="company-line">PACA No ${escapeHtml(payload.company.pacaNo)}</p>
        </div>
      </div>

      ${subtitle}

      <table>
        <tbody>
          <tr class="label-row">
            <td>Arrival Date</td>
            <td class="amount">${escapeHtml(payload.arrivalDate ?? "—")}</td>
          </tr>
          <tr class="label-row">
            <td>Purchase Order (${formatQuantity(payload.totalBoxes)} BOXES)</td>
            <td class="amount">${escapeHtml(payload.purchaseOrderNumber)}</td>
          </tr>
          <tr class="subtotal-row">
            <td>Subtotal Inventory${inventoryEstimateNote}</td>
            <td class="amount">${formatCurrency(payload.inventorySubtotal)}</td>
          </tr>
          ${expenseRows}
          <tr class="subtotal-row">
            <td>Subtotal Expenses</td>
            <td class="amount">${formatCurrency(payload.expensesSubtotal)}</td>
          </tr>
          <tr class="total-row">
            <td>Total Expenses and Inventory</td>
            <td class="amount">${formatCurrency(payload.totalExpenses)}</td>
          </tr>
        </tbody>
      </table>

      <table>
        <tbody>
          <tr class="label-row">
            <td colspan="2">Sales Relation</td>
          </tr>
          <tr class="label-row">
            <td>Invoice No</td>
            <td class="amount">Amount</td>
          </tr>
          ${salesRows}
          <tr class="total-row">
            <td>Total Sales</td>
            <td class="amount">${formatCurrency(payload.totalSales)}</td>
          </tr>
        </tbody>
      </table>

      <table>
        <tbody>
          <tr class="label-row">
            <td colspan="2">BALANCE</td>
          </tr>
          <tr>
            <td>Total Sales</td>
            <td class="amount">${formatCurrency(payload.totalSales)}</td>
          </tr>
          <tr>
            <td>Total Expenses and Inventory</td>
            <td class="amount">${formatCurrency(payload.totalExpenses)}</td>
          </tr>
          <tr class="total-row">
            <td>Grand Total</td>
            <td class="${grandTotalClass}">${formatCurrency(payload.grandTotal)}</td>
          </tr>
          <tr>
            <td class="notes" colspan="2"><span class="notes-title">NOTES:</span>${notes}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </body>
</html>`;
}
