import type { ProductQualityPdfPayload } from "./schema.js";
import { getWatermarkDataUrl, getWatermarkStyles } from "./watermark.js";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isSafeDataUrl(value: string): boolean {
  return value.startsWith("data:image/");
}

/** "2026-12-08" -> "December 8, 2026". Any other text is printed as received. */
function formatDisplayDate(value: string): string {
  const isoDate = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return value;
  // UTC on both sides, so the calendar day never shifts.
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  }).format(date);
}

export function buildProductQualityHtml(
  payload: ProductQualityPdfPayload,
): string {
  const logoDataUrl = getWatermarkDataUrl();
  const photos = payload.photos
    .filter(isSafeDataUrl)
    .map(
      (photo, index) =>
        `<img class="photo" src="${photo}" alt="Inspection photo ${index + 1}" />`,
    )
    .join("");

  const notes = payload.notes.trim()
    ? escapeHtml(payload.notes)
    : "No inspector notes provided.";
  const displayDate = formatDisplayDate(payload.date);

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <style>
      @page { size: Letter; margin: 36px 40px 48px; }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: Helvetica, Arial, sans-serif;
        font-size: 15px;
        color: #1a1a1a;
        line-height: 1.5;
      }
      ${getWatermarkStyles()}
      .banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        border-bottom: 2px solid #1b5e3b;
        padding-bottom: 12px;
        margin-bottom: 18px;
      }
      .banner img {
        width: 200px;
        max-height: 64px;
        object-fit: contain;
      }
      .banner strong {
        font-size: 22px;
        letter-spacing: 0.04em;
        color: #1b5e3b;
      }
      .meta {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 12px;
        margin-bottom: 18px;
        background: #f4f7f5;
        padding: 14px 16px;
        border-radius: 6px;
      }
      .meta span {
        font-size: 12px;
        color: #555;
        text-transform: uppercase;
        letter-spacing: 0.03em;
      }
      .meta b {
        display: block;
        margin-top: 4px;
        font-size: 15px;
        color: #111;
        text-transform: none;
        letter-spacing: 0;
      }
      h4 {
        margin: 0 0 8px;
        font-size: 13px;
        letter-spacing: 0.08em;
        color: #1b5e3b;
      }
      .copy {
        margin-bottom: 16px;
      }
      .copy b {
        display: block;
        font-size: 17px;
        margin-bottom: 6px;
      }
      .copy p {
        margin: 0;
        font-size: 15px;
        white-space: pre-wrap;
      }
      .photos {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 8px;
        margin-bottom: 18px;
        min-height: 72px;
      }
      .photo {
        width: 100%;
        height: 110px;
        object-fit: cover;
        border: 1px solid #ddd;
        border-radius: 4px;
      }
      .section {
        margin-bottom: 14px;
        border: 1px solid #e2e8e4;
        border-radius: 6px;
        padding: 14px 16px;
      }
      .section b {
        display: block;
        margin-bottom: 10px;
        font-size: 13px;
        letter-spacing: 0.06em;
        color: #1b5e3b;
      }
      .section span {
        display: block;
        margin-bottom: 6px;
        font-size: 15px;
      }
      .footer {
        margin-top: 24px;
        padding-top: 10px;
        border-top: 1px solid #ddd;
        font-size: 12px;
        color: #666;
        text-align: center;
      }
    </style>
  </head>
  <body>
    <div class="pdf-content">
      <div class="banner">
        <img src="${logoDataUrl}" alt="CIMA Produce Inc." />
        <strong>QUALITY REPORT</strong>
      </div>

      <div class="meta">
        <span>Fecha<br /><b>${escapeHtml(displayDate)}</b></span>
        <span>Llegada<br /><b>${escapeHtml(payload.arrivalTime || "—")}</b></span>
        <span>LOT/PO<br /><b>${escapeHtml(payload.lot)}</b></span>
        <span>Responsable<br /><b>${escapeHtml(payload.responsable)}</b></span>
        <span>Vendor<br /><b>${escapeHtml(payload.vendor || "—")}</b></span>
        <span>Buyer<br /><b>${escapeHtml(payload.buyer || "—")}</b></span>
      </div>

      <h4>INSPECTION</h4>
      <div class="copy">
        <b>${escapeHtml(payload.product)}</b>
        <p>${notes}</p>
      </div>

      <div class="photos">${photos}</div>

      <div class="section">
        <b>QUALITY CHECKLIST</b>
        <span>¿Se contactó al Buyer? &nbsp; ${escapeHtml(payload.buyerContacted.toUpperCase())}</span>
        <span>¿Se realizó algún return? &nbsp; ${escapeHtml(payload.returnMade.toUpperCase())}</span>
        <span>¿Se autorizó Repack? &nbsp; ${escapeHtml(payload.repackAuthorized.toUpperCase())}</span>
        <span>Return #: ${escapeHtml(payload.returnNumber || "0")}</span>
      </div>

      <div class="section">
        <b>PRODUCTS</b>
        <span>Producto: ${escapeHtml(payload.product)}</span>
        <span>Total Bxs: ${escapeHtml(payload.totalBoxes)}</span>
        <span>Revisadas: ${escapeHtml(payload.reviewedBoxes)}</span>
        <span>Calidad: ${escapeHtml(payload.quality)}</span>
        <span>Return: ${escapeHtml(payload.returnValue)} · QNT: ${escapeHtml(payload.quantity)}</span>
      </div>

      <div class="footer">CIMA Produce Inc. · Reporte de calidad</div>
    </div>
  </body>
</html>`;
}
