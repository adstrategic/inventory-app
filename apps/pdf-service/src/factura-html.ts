import type { FacturaPdfPayload } from "./schema.js";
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
  return `$${amount.toFixed(2)}`;
}

function formatSignedCurrency(amount: number): string {
  return `${amount < 0 ? "-" : "+"} ${formatCurrency(Math.abs(amount))}`;
}

function buildTotalsRows(payload: FacturaPdfPayload): string {
  const baseRows = `
      <div class="totals-row"><span>Sub total:</span><span>${formatCurrency(payload.totals.subtotal)}</span></div>
      <div class="totals-row"><span>Discount:</span><span>${formatCurrency(payload.totals.discount)}</span></div>`;

  if (payload.adjustments.length === 0) {
    return `${baseRows}
      <div class="totals-row"><strong>Invoice total:</strong><strong>${formatCurrency(payload.totals.total)}</strong></div>`;
  }

  const adjustedTotal =
    payload.totals.adjustedTotal ??
    payload.adjustments.reduce((sum, a) => sum + a.amount, payload.totals.total);

  const adjustmentRows = payload.adjustments
    .map((adjustment) => {
      const label = adjustment.type === "CREDIT_NOTE" ? "Credit note" : "Debit note";
      const description = adjustment.description
        ? `<span class="adjustment-description">${escapeHtml(adjustment.description)}</span>`
        : "";
      return `
      <div class="totals-row"><span>${label} ${escapeHtml(adjustment.documentNumber)}${description}</span><span>${formatSignedCurrency(adjustment.amount)}</span></div>`;
    })
    .join("");

  return `${baseRows}
      <div class="totals-row"><span>Invoice total:</span><span>${formatCurrency(payload.totals.total)}</span></div>
      ${adjustmentRows}
      <div class="totals-row totals-adjusted"><strong>Adjusted total:</strong><strong>${formatCurrency(adjustedTotal)}</strong></div>`;
}

export function buildFacturaHtml(payload: FacturaPdfPayload): string {
  const rows = payload.items
    .map(
      (item) => `
        <tr>
          <td class="center">${item.index}</td>
          <td>${escapeHtml(item.description)}</td>
          <td class="right">${escapeHtml(String(item.quantity))}</td>
          <td class="right">${formatCurrency(item.unitPrice)}</td>
          <td class="right">${formatCurrency(item.amount)}</td>
        </tr>
      `,
    )
    .join("");

  const messageBlock = payload.invoice.message
    ? `<div class="invoice-meta-row">MESSAGE: ${escapeHtml(payload.invoice.message)}</div>`
    : "";
  const purchaseOrderBlock = payload.invoice.purchaseOrder
    ? `<div class="invoice-meta-row">P.O. ${escapeHtml(payload.invoice.purchaseOrder)}</div>`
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
        font-size: 14px;
        color: #111;
      }
      ${getWatermarkStyles()}
      .header {
        display: grid;
        grid-template-columns: 200px 1fr;
        gap: 20px;
        margin-bottom: 30px;
      }
      .logo-wrap {
        width: 300px;
        height: 150px;
        display: flex;
        align-items: flex-start;
      }
      .logo-wrap img {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
      }
      .company {
        text-align: right;
      }
      .company-title {
        margin: 0 0 5px;
        font-size: 18px;
        color: #008000;
        font-weight: 700;
      }
      .company-line {
        margin: 0 0 3px;
      }
      .billing {
        display: grid;
        grid-template-columns: 1fr 1fr;
        margin-bottom: 12px;
      }
      .section-title {
        font-weight: 700;
        margin: 0 0 5px;
        
      }
      .billing-line {
        margin: 0 0 3px;
        
      }
      .invoice-meta {
        text-align: right;
      }
      .invoice-meta-row {
        margin: 0 0 3px;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 20px;
      }
      th, td {
        border: 1px solid #aaa;
        padding: 8px 6px;
        vertical-align: top;
        font-size: 12px;
      }
      th {
        text-align: center;
        background: #e5e5e5;
        font-weight: 700;
      }
      .center { text-align: center; }
      .right { text-align: right; }
      .totals {
        margin-left: auto;
        width: 260px;
        margin-bottom: 30px;
      }
      .totals-row {
        display: grid;
        grid-template-columns: 1fr auto;
        gap: 8px;
        margin-bottom: 8px;
        
      }
      .totals-row strong {
        font-weight: 700;
      }
      .totals-wide {
        width: 340px;
      }
      .totals-adjusted {
        border-top: 1px solid #aaa;
        padding-top: 8px;
      }
      .adjustment-description {
        display: block;
        color: #666;
        font-size: 10px;
      }
      .remarks-title {
        margin: 0 0 5px;
        
        font-weight: 700;
      }
      .remarks-text {
        margin: 0 0 20px;
        color: #666;
        font-size: 10px;
      }
      .paca {
        margin: 0;
        color: #666;
        font-size: 9px;
        text-align: justify;
      }
    </style>
  </head>
  <body>
    <div class="pdf-content">
    <div class="header">
      <div class="logo-wrap">
        <img src="${payload.company.logoDataUrl}" alt="Company logo" />
      </div>
      <div class="company">
        <p class="company-title">${escapeHtml(payload.company.name)}</p>
        <p class="company-line">${escapeHtml(payload.company.address)}</p>
        <p class="company-line">Email: ${escapeHtml(payload.company.email)}</p>
        <p class="company-line">Phone: ${escapeHtml(payload.company.phone)}</p>
      </div>
    </div>

    <div class="billing">
      <div>
        <p class="section-title">BILLED TO:</p>
        <p class="billing-line">${escapeHtml(payload.client.name)}</p>
        <p class="billing-line">${escapeHtml(payload.client.address)}</p>
        <p class="billing-line">Phone: ${escapeHtml(payload.client.phone)}</p>
        <p class="billing-line">Contact Person: ${escapeHtml(payload.client.contact)}</p>
        <p class="billing-line">Email: ${escapeHtml(payload.client.email)}</p>
      </div>
      <div class="invoice-meta">
        <p class="invoice-meta-row"><strong>INVOICE No: ${escapeHtml(payload.invoice.number)}</strong></p>
        <p class="invoice-meta-row">Issue date: ${escapeHtml(payload.invoice.issueDate)}</p>
        <p class="invoice-meta-row">Due date: ${escapeHtml(payload.invoice.dueDate)}</p>
        ${purchaseOrderBlock}
        ${messageBlock}
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th style="width: 100px;">ITEM</th>
          <th>DESCRIPTION</th>
          <th style="width: 100px;">BOXES</th>
          <th style="width: 100px;">PRICE PER UNIT</th>
          <th style="width: 100px;">AMOUNT</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>

    <div class="totals${payload.adjustments.length > 0 ? " totals-wide" : ""}">
      ${buildTotalsRows(payload)}
    </div>

    <p class="remarks-title">REMARKS:</p>
    <p class="remarks-text">${escapeHtml(payload.wireTransferInstructions)}</p>

    <p class="paca">${escapeHtml(payload.pacaTerms)}</p>
    </div>
  </body>
</html>`;
}
