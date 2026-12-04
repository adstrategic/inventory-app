import type { DispatchOrderPdfPayload } from "./schema.js";
import { getWatermarkStyles } from "./watermark.js";

// Fallback for payloads from a backend that does not send pallets yet.
const UNITS_PER_PALLET = 70;

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildDispatchOrderHtml(
  payload: DispatchOrderPdfPayload,
): string {
  const rows = payload.items
    .map((item) => {
      // Only the warehouse copy carries this: the picker takes `product`, but the
      // client's paperwork will name something else. It sits inside the product cell
      // rather than on its own row, so it can never be mistaken for a separate item.
      // Kept to plain ASCII — Helvetica has no glyph for symbols like U+26A0.
      const substitutionNote = item.dispatchAsDescription
        ? `<div class="substitution-note">&gt;&gt; DISPATCH AS: ${escapeHtml(
            item.dispatchAsDescription,
          )}</div>`
        : "";

      return `
      <tr>
        <td>${escapeHtml(item.product)}${substitutionNote}</td>
        <td class="right">${escapeHtml(item.lot)}</td>
        <td class="right">${escapeHtml(String(item.quantity))}</td>
        <td class="right">${escapeHtml((item.pallets ?? item.quantity / UNITS_PER_PALLET).toFixed(2))}</td>
        <td class="right">${escapeHtml(item.totalWeightKg.toFixed(2))}</td>
      </tr>
    `;
    })
    .join("");

  const copyLabelLine = payload.copyLabel
    ? `<p class="copy-label">${escapeHtml(payload.copyLabel)}</p>`
    : "";

  const purchaseOrderLine = payload.purchaseOrderRef
    ? `<p class="meta"><strong>Ref: PO ${escapeHtml(payload.purchaseOrderRef)}</strong></p>`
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
        grid-template-columns: 300px 1fr;
        gap: 50px;
        margin-bottom: 30px;
      }
      .logo {
        width: 300px;
        max-height: 180px;
        object-fit: contain;
      }
      .title {
        margin: 0 0 5px;
        font-size: 22px;
        font-weight: 700;
      }
      .meta {
        margin: 0 0 5px;
        font-size: 16px;
      }
      .section-title {
        margin: 0 0 5px;
        font-size: 16px;
        font-weight: 700;
      }
      .locations {
        display: grid;
        grid-template-columns: 1fr 1fr;
        column-gap: 50px;
        row-gap: 0;
        align-items: end;
        margin-bottom: 30px;
      }
      .client-block {
        grid-column: 2;
      }
      .section-line {
        margin: 0 0 5px;
        font-size: 14px;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin: 0 0 30px;
      }
      th, td {
        border: 2px solid #aaa;
        padding: 10px 8px;
      }
      th {
        background: #e5e5e5;
        text-align: center;
      }
      .right { text-align: right; }
      .substitution-note {
        background: #fff3cd;
        border-left: 4px solid #d97706;
        font-weight: 700;
        font-size: 12px;
        margin-top: 6px;
        padding: 4px 6px;
      }
      .copy-label {
        margin: 0 0 5px;
        font-size: 14px;
        font-weight: 700;
        letter-spacing: 1px;
        color: #b45309;
      }
      .note {
        margin: 0 0 60px;
      }
      .signature {
        width: 300px;
        border-top: 1px dashed #444;
        margin-bottom: 5px;
      }
      .vendor-title {
        margin: 50px 0 5px;
        font-weight: 700;
      }
      .paca {
        margin: 50px 0 0;
        color: #666;
        font-size: 8px;
      }
    </style>
  </head>
  <body>
    <div class="pdf-content">
    <div class="header">
      <img class="logo" src="${payload.company.logoDataUrl}" alt="Company logo" />
      <div>
        <p class="title">DISPATCH ORDER No ${escapeHtml(payload.dispatchOrderNumber)}</p>
        ${copyLabelLine}
        ${purchaseOrderLine}
        <p class="meta">Issue Date: ${escapeHtml(payload.issueDate)}</p>
      </div>
    </div>

    <div class="locations">
      <div class="client-block">
        <p class="meta"><strong>REF:</strong> ${escapeHtml(payload.businessName || "N/A")}</p>
        ${payload.clientName ? `<p class="meta">${escapeHtml(payload.clientName)}</p>` : ""}
        ${payload.poNumber ? `<p class="meta"><strong>P.O:</strong> ${escapeHtml(payload.poNumber)}</p>` : ""}
      </div>
      <div>
        <p class="section-title">Pick up information:</p>
        <p class="section-line">${escapeHtml(payload.pickUpAddress || "N/A")}</p>
        <p class="section-line">${escapeHtml(payload.cityInfo || "")}</p>
      </div>
      <div>
        <p class="section-title">Drop off information:</p>
        <p class="section-line">${escapeHtml(payload.dropOffAddress || "N/A")}</p>
        <p class="section-line">${escapeHtml(payload.dropOffCityInfo || "")}</p>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Product</th>
          <th style="width: 50px;">Lot</th>
          <th style="width: 50px;">Quantity</th>
          <th style="width: 60px;">Pallets</th>
          <th style="width: 70px;">Weight (KG)</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
        <tr>
          <td><strong>Total</strong></td>
          <td></td>
          <td class="right"><strong>${escapeHtml(String(payload.totalQuantity))}</strong></td>
          <td class="right"><strong>${escapeHtml((payload.totalPallets ?? payload.totalQuantity / UNITS_PER_PALLET).toFixed(2))}</strong></td>
          <td class="right"><strong>${escapeHtml(payload.totalWeightKg.toFixed(2))}</strong></td>
        </tr>
      </tbody>
    </table>

    <p class="note">I confirm that all the products received are in good order and conditions.</p>
    <div class="signature"></div>
    <p style="margin: 0;">Receiver's Signature</p>

    <p class="vendor-title">Vendor:</p>
    <p style="margin: 0;">${escapeHtml(payload.vendorName)}</p>

    <p class="paca">${escapeHtml(payload.pacaTerms)}</p>
    </div>
  </body>
</html>`;
}
