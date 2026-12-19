import type { PurchaseOrderPdfPayload } from "./schema.js";
import { getWatermarkStyles } from "./watermark.js";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatCurrency(amount: number): string {
  const absolute = Math.abs(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${amount < 0 ? "-" : ""}$${absolute}`;
}

/** A price not set yet (open price) prints as "-", never as $0.00. */
function formatOptionalCurrency(amount: number | null): string {
  return amount == null ? "-" : formatCurrency(amount);
}

function formatQuantity(value: number): string {
  return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

/** Terms rows are dropped entirely when the purchase order left them blank. */
function termRow(label: string, value: string): string {
  if (!value.trim()) return "";
  return `
          <p class="term"><span class="term-label">${escapeHtml(label)}</span>${escapeHtml(value)}</p>`;
}

function contactLine(label: string, value: string): string {
  if (!value.trim()) return "";
  return `
          <p class="party-line"><strong>${escapeHtml(label)}</strong> ${escapeHtml(value)}</p>`;
}

export function buildPurchaseOrderHtml(payload: PurchaseOrderPdfPayload): string {
  const rows = payload.items
    .map(
      (item) => `
          <tr>
            <td class="center">${item.index}</td>
            <td>${escapeHtml(item.description)}</td>
            <td class="center">${formatQuantity(item.quantity)}</td>
            <td class="right">${formatOptionalCurrency(item.unitPrice)}</td>
            <td class="right">${formatOptionalCurrency(item.amount)}</td>
          </tr>`,
    )
    .join("");

  // Dropped entirely when the purchase order has no notes.
  const notes = payload.notes?.trim() ?? "";
  const notesSection = notes
    ? `
      <div class="box notes">
        <p class="party-title">NOTES:</p>
        <p class="notes-text">${escapeHtml(notes)}</p>
      </div>
`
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
        align-items: center;
        margin-bottom: 16px;
      }
      .logo {
        width: 240px;
        max-height: 110px;
        object-fit: contain;
      }
      .company {
        text-align: center;
      }
      .company-title {
        margin: 0 0 5px;
        font-size: 18px;
        font-weight: 700;
      }
      .company-line {
        margin: 0 0 3px;
        font-size: 12px;
        font-weight: 700;
      }
      .box {
        border: 1px solid #111;
        border-bottom: none;
      }
      .title {
        margin: 0;
        padding: 8px;
        text-align: center;
        font-size: 17px;
        font-weight: 700;
      }
      .terms {
        padding: 8px 10px;
      }
      .term {
        margin: 0 0 4px;
      }
      .term-label {
        display: inline-block;
        min-width: 150px;
        font-weight: 700;
      }
      .parties {
        display: grid;
        grid-template-columns: 1fr 1fr;
      }
      .party {
        padding: 8px 10px;
      }
      .party + .party {
        border-left: 1px solid #111;
        text-align: center;
      }
      .party-title {
        margin: 0 0 3px;
        font-weight: 700;
      }
      .party-line {
        margin: 0 0 3px;
      }
      .notes {
        padding: 8px 10px;
        break-inside: avoid;
      }
      .notes-text {
        margin: 0;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      table {
        width: 100%;
        border-collapse: collapse;
      }
      tr { break-inside: avoid; }
      th, td {
        border: 1px solid #111;
        padding: 7px 6px;
        vertical-align: top;
      }
      th {
        text-align: center;
        background: #e5e5e5;
        font-weight: 700;
      }
      /* Keeps the tall, mostly-empty item grid of the printed reference form. */
      .items tbody tr:last-child td {
        height: 260px;
      }
      /* Repeats on every page, above the content, and keeps it readable. */
      .void-stamp {
        position: fixed;
        top: 50%;
        left: 50%;
        z-index: 2;
        transform: translate(-50%, -50%) rotate(-35deg);
        padding: 4px 28px;
        border: 8px solid #c00;
        color: #c00;
        font-size: 120px;
        font-weight: 700;
        letter-spacing: 8px;
        opacity: 0.35;
      }
      .center { text-align: center; }
      .right { text-align: right; }
      .footer-note {
        font-size: 8px;
        text-align: center;
        vertical-align: middle;
      }
      .total-label {
        text-align: center;
        font-weight: 700;
        background: #e5e5e5;
      }
      .total-amount {
        text-align: right;
        font-weight: 700;
        background: #e5e5e5;
      }
    </style>
  </head>
  <body>${payload.voided ? '<div class="void-stamp">VOIDED</div>' : ""}
    <div class="pdf-content">
      <div class="header">
        <img class="logo" src="${payload.company.logoDataUrl}" alt="Company logo" />
        <div class="company">
          <p class="company-title">${escapeHtml(payload.company.name)}</p>
          <p class="company-line">${escapeHtml(payload.company.address)}</p>
          <p class="company-line">${escapeHtml(payload.company.email)}</p>
          <p class="company-line">${escapeHtml(payload.company.phone)}</p>
          <p class="company-line">DUMS No ${escapeHtml(payload.company.dumsNo)}</p>
          <p class="company-line">PACA No ${escapeHtml(payload.company.pacaNo)}</p>
        </div>
      </div>

      <div class="box">
        <p class="title">PURCHASE ORDER No ${escapeHtml(payload.purchaseOrderNumber)}${payload.voided ? " - VOIDED" : ""}</p>
      </div>

      <div class="box terms">
        <p class="term"><span class="term-label">Order Date:</span>${escapeHtml(payload.orderDate)}</p>
        ${termRow("Ship Date:", payload.terms.ship)}
        ${termRow("Pay Terms:", payload.terms.payment)}
        ${termRow("Sale Term:", payload.terms.sale)}
        ${termRow("Negociation Terms:", payload.terms.negotiation)}
      </div>

      <div class="box parties">
        <div class="party">
          <p class="party-title">VENDOR:</p>
          <p class="party-line">${escapeHtml(payload.vendor.name)}</p>
          ${contactLine("Email:", payload.vendor.email)}
          ${contactLine("Contact:", payload.vendor.contact)}
          ${contactLine("Phone:", payload.vendor.phone)}
        </div>
        <div class="party">
          <p class="party-title">SHIP TO:</p>
          <p class="party-line">${escapeHtml(payload.company.name)}</p>
          <p class="party-line"><strong>Address:</strong></p>
          <p class="party-line">${escapeHtml(payload.company.address)}</p>
          ${contactLine("Contact:", payload.company.contact)}
          ${contactLine("Phone:", payload.company.phone)}
        </div>
      </div>
${notesSection}
      <table class="items">
        <thead>
          <tr>
            <th style="width: 70px;">ITEM</th>
            <th>DESCRIPTION</th>
            <th style="width: 80px;">QTY</th>
            <th style="width: 90px;">RATE</th>
            <th style="width: 100px;">AMOUNT</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
        <tfoot>
          <tr>
            <td class="footer-note" colspan="3">${escapeHtml(payload.footerNote)}</td>
            <td class="total-label">TOTAL</td>
            <td class="total-amount">${formatOptionalCurrency(payload.total)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  </body>
</html>`;
}
